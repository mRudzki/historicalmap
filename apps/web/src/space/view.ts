// The space map: a "powers of ten" zoom from the globe out to the edge of the observable
// universe, drawn on a canvas over the map. Zooming all the way in returns to the map.
// Year mode hides what had not formed yet; Known world fogs what people did not know yet.

import { BIG_BANG } from '../deep-time/scale';
import { eventsNear, periodsAt, type Source } from '../deep-time/events';
import { formatYear } from '../format';
import { landRings, loadLand } from '../land';
import { t } from '../strings';
import { cosmologyAt } from './cosmology';
import { drawProbe, placeProbes, voyagerAt } from './voyager';
import { drawStar, drawStellarDisc, kelvinToRgb, renderSky, type Sky } from './starlight';
import {
  AU, EARTH_POS, GALACTIC_CENTRE, LOCAL_GROUP_CENTRE, LY, OBJECTS, byId, formatDistance, levelAt, statusAt,
  type SpaceObject, type Status,
} from './objects';

export type SpaceMode = 'year' | 'known';

const EARTH_RADIUS = 6_371_000;
const MAX_LOG_W = Math.log10(1.15e27);
/** Closest zoom anywhere (2,000 km across): enough to see a moon or a small planet as a ball. */
const MIN_LOG_W = Math.log10(2e6);
export const FOG = { vague: 0.42, unknown: 0.78 } as const;
const FOG_COLOR = '3, 5, 12';

const smoothstep = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** 0 while `ratio` is below `lo`, 1 above `hi` (on a log scale). */
const ramp = (ratio: number, lo: number, hi: number) =>
  smoothstep((Math.log10(ratio) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)));
const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The camera follows the structure that matters at the current width: Earth, Sun, galactic centre, Local Group. */
export function cameraCentre(width: number): [number, number] {
  const hops: [[number, number], [number, number]][] = [
    [EARTH_POS, [0, 0]], [[0, 0], GALACTIC_CENTRE], [GALACTIC_CENTRE, LOCAL_GROUP_CENTRE],
  ];
  const c: [number, number] = [EARTH_POS[0], EARTH_POS[1]];
  for (const [a, b] of hops) {
    const d = dist(a, b);
    const f = ramp(width, 1.5 * d, 6 * d);
    c[0] += (b[0] - a[0]) * f;
    c[1] += (b[1] - a[1]) * f;
  }
  return c;
}

/** Seeded pseudo-random numbers, so the star field and the cosmic web look the same every time. */
function random(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const WEB_FORMED = BIG_BANG + 1e9;
const WEB_KNOWN = 1986;
const KIND_LABEL: Record<SpaceObject['kind'], string> = {
  star: 'Star', planet: 'Planet', moon: 'Moon', dwarf: 'Dwarf planet', probe: 'Space probe', belt: 'Belt of small bodies',
  nebula: 'Nebula', galaxy: 'Galaxy', 'black-hole': 'Black hole', group: 'Group of galaxies', cluster: 'Cluster of galaxies',
  supercluster: 'Supercluster', wall: 'Wall of galaxies', horizon: 'Horizon',
};

interface Hit { o: SpaceObject; x: number; y: number; r: number }
interface Label { x: number; y: number; w: number; h: number }

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const sourceList = (sources: Source[]) => {
  const ul = el('ul', { className: 'known-sources' });
  for (const s of sources) ul.append(el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', textContent: s.title })));
  return ul;
};

export class SpaceView {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  active = false;
  private logW = 8;
  private target = 8;
  private minLogW = 7.5;
  private raf = 0;
  private year = 2000;
  private mode: SpaceMode = 'year';
  private selected: SpaceObject | null = null;
  private hits: Hit[] = [];
  private globe = { lng: 12, lat: 45 };
  private land: [number, number][][] | null = null;
  private sky: { key: string; sky: Sky } | null = null;
  private web: { nodes: [number, number][]; links: [number, number][] };
  private panelKey = '';
  private pointers = new Map<number, { x: number; y: number }>();
  private pinch = 0;
  /** Offset (m) of the view from where the camera would look by itself. */
  private pan: [number, number] = [0, 0];
  /** Fling after a drag, in screen px per frame. */
  private velocity: [number, number] = [0, 0];
  /** Zooming in keeps this world point under this screen point. */
  private anchor: { sx: number; sy: number; wx: number; wy: number } | null = null;
  /** The view glides to this object and stays on it until the user drags. */
  private follow: SpaceObject | null = null;
  /** Glide back to the automatic camera (the recentre button). */
  private homing = false;
  private drag: { x: number; y: number; moved: boolean } | null = null;
  private suppressClick = false;
  private geom = { w: 1000, h: 800, cx: 500 };
  private earthOnScreen = true;
  private buttons: HTMLDivElement;

  constructor(private parent: HTMLElement, private panel: HTMLElement, private onExit: () => void) {
    this.canvas = el('canvas', { id: 'space', hidden: true });
    this.canvas.setAttribute('aria-label', t.spaceAria);
    parent.append(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;
    this.web = makeWeb(random(42));
    this.canvas.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    this.canvas.addEventListener('click', (e) => this.onClick(e));
    this.canvas.addEventListener('dblclick', (e) => this.onDoubleClick(e));
    this.canvas.addEventListener('mousemove', (e) => {
      if (this.drag) return;
      this.canvas.style.cursor = this.hitAt(e.offsetX, e.offsetY) ? 'pointer' : 'grab';
    });
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    const up = (e: PointerEvent) => {
      this.pointers.delete(e.pointerId);
      this.pinch = 0;
      if (this.pointers.size === 0 && this.drag) {
        this.suppressClick = this.drag.moved;
        this.drag = null;
        this.canvas.style.cursor = 'grab';
        this.loop(); // let a fling glide out
      }
    };
    this.canvas.addEventListener('pointerup', up);
    this.canvas.addEventListener('pointercancel', up);
    window.addEventListener('resize', () => this.active && this.draw());
    window.addEventListener('keydown', (e) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (!this.active || tag === 'INPUT' || tag === 'SELECT') return;
      const step = 60;
      if (e.key === '+' || e.key === '=') this.zoomBy(-0.5);
      else if (e.key === '-' || e.key === '_') this.zoomBy(0.5);
      else if (e.key === 'ArrowLeft') this.panBy(step, 0);
      else if (e.key === 'ArrowRight') this.panBy(-step, 0);
      else if (e.key === 'ArrowUp') this.panBy(0, step);
      else if (e.key === 'ArrowDown') this.panBy(0, -step);
      else if (e.key === '0' || e.key === 'Home') this.recentre();
      else return;
      e.preventDefault();
    });
    // On-screen zoom buttons, for touch screens and for anyone without a wheel.
    this.buttons = el('div', { id: 'space-zoom', hidden: true });
    for (const [label, aria, act] of [
      ['+', t.zoomIn, () => this.zoomBy(-0.5)],
      ['−', t.zoomOut, () => this.zoomBy(0.5)],
      ['⌖', t.recentre, () => this.recentre()],
    ] as const) {
      const b = el('button', { type: 'button', textContent: label, title: aria });
      b.setAttribute('aria-label', aria);
      b.addEventListener('click', act);
      this.buttons.append(b);
    }
    parent.append(this.buttons);
  }

  /** Width (m) the view starts at so that the Earth is as big as the globe was on the map. */
  static widthFor(globeRadiusPx: number, viewWidthPx: number): number {
    return (viewWidthPx * EARTH_RADIUS) / Math.max(10, globeRadiusPx);
  }

  enter(opts: { globeRadiusPx: number; lng: number; lat: number; zoomTo?: number }): void {
    const width = this.parent.clientWidth || 1000;
    const start = Math.log10(SpaceView.widthFor(opts.globeRadiusPx, width));
    this.minLogW = Math.min(start, Math.log10(SpaceView.widthFor(80, width)));
    this.logW = start;
    this.target = opts.zoomTo ?? start + 0.35;
    this.globe = { lng: opts.lng, lat: opts.lat };
    this.pan = [0, 0];
    this.velocity = [0, 0];
    this.anchor = null;
    this.follow = null;
    this.homing = false;
    this.active = true;
    this.canvas.hidden = false;
    this.buttons.hidden = false;
    document.documentElement.classList.add('in-space');
    if (!this.land) void loadLand('110m').then((land) => { this.land = landRings(land); this.draw(); });
    this.panelKey = '';
    this.loop();
  }

  exit(): void {
    this.active = false;
    this.canvas.hidden = true;
    this.buttons.hidden = true;
    this.selected = null;
    this.follow = null;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    document.documentElement.classList.remove('in-space');
  }

  setState(year: number, mode: SpaceMode): void {
    this.year = year;
    this.mode = mode;
    if (this.active) this.draw();
  }

  /** Jump to a width (m), e.g. the Milky Way for a year before the Sun formed. */
  zoomToWidth(width: number): void {
    this.anchor = null;
    this.target = Math.min(MAX_LOG_W, Math.log10(width));
    this.loop();
  }

  get width(): number { return 10 ** this.logW; }

  /**
   * Zoom by `dLog` orders of magnitude (negative: in). With a screen point, zooming in keeps what
   * is under it in place, like a map. Zooming in past the Earth returns to the globe.
   */
  zoomBy(dLog: number, at?: { x: number; y: number }): void {
    const next = Math.min(MAX_LOG_W, this.target + dLog);
    if (dLog < 0 && next < this.minLogW - 0.25 && this.earthOnScreen && (!this.follow || this.follow.id === 'earth')) {
      this.onExit();
      return;
    }
    this.target = Math.max(MIN_LOG_W, next);
    this.velocity = [0, 0];
    if (at && dLog < 0 && !this.follow) {
      const [wx, wy] = this.toWorld(at.x, at.y);
      this.anchor = { sx: at.x, sy: at.y, wx, wy };
    } else if (dLog > 0) this.anchor = null;
    this.loop();
  }

  /** Move the view by screen pixels. */
  panBy(dx: number, dy: number): void {
    const s = this.geom.w / this.width;
    this.pan[0] -= dx / s;
    this.pan[1] += dy / s;
    this.follow = null;
    this.homing = false;
    this.anchor = null;
    this.draw();
  }

  /** Back to the automatic camera (the Earth, the Sun, the galaxy... by scale). */
  recentre(): void {
    this.follow = null;
    this.anchor = null;
    this.velocity = [0, 0];
    this.homing = true;
    this.loop();
  }

  private centre(W: number): [number, number] {
    const c = cameraCentre(W);
    return [c[0] + this.pan[0], c[1] + this.pan[1]];
  }

  private toWorld(sx: number, sy: number): [number, number] {
    const { w, h, cx } = this.geom;
    const s = w / this.width;
    const c = this.centre(this.width);
    return [c[0] + (sx - cx) / s, c[1] - (sy - h / 2) / s];
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault();
    const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
    // A trackpad pinch arrives as a wheel with ctrlKey and small deltas.
    const k = e.ctrlKey ? 0.012 : 0.0016;
    this.zoomBy(Math.max(-0.5, Math.min(0.5, px * k)), { x: e.offsetX, y: e.offsetY });
  }

  private onPointerDown(e: PointerEvent): void {
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 1) {
      this.drag = { x: e.clientX, y: e.clientY, moved: false };
      this.velocity = [0, 0];
    }
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.pointers.has(e.pointerId)) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const rect = this.canvas.getBoundingClientRect();
      const mid = { x: (a.x + b.x) / 2 - rect.left, y: (a.y + b.y) / 2 - rect.top };
      if (this.pinch) this.zoomBy(-Math.log10(d / this.pinch) * 1.2, mid);
      this.pinch = d;
      if (this.drag) this.drag.moved = true;
      return;
    }
    if (!this.drag) return;
    const dx = e.clientX - this.drag.x;
    const dy = e.clientY - this.drag.y;
    if (!this.drag.moved && Math.hypot(dx, dy) < 4) return;
    if (!this.drag.moved) {
      this.canvas.style.cursor = 'grabbing';
      this.canvas.setPointerCapture?.(e.pointerId);
    }
    this.drag.moved = true;
    this.drag.x = e.clientX;
    this.drag.y = e.clientY;
    this.panBy(dx, dy);
    this.velocity = [this.velocity[0] * 0.5 + dx * 0.5, this.velocity[1] * 0.5 + dy * 0.5];
  }

  private onClick(e: MouseEvent): void {
    if (this.suppressClick) { this.suppressClick = false; return; }
    const hit = this.hitAt(e.offsetX, e.offsetY);
    if (hit) this.flyTo(hit.o);
    else this.select(null);
  }

  private onDoubleClick(e: MouseEvent): void {
    if (this.hitAt(e.offsetX, e.offsetY)) return; // the click already flew there
    this.zoomBy(-1, { x: e.offsetX, y: e.offsetY });
  }

  select(o: SpaceObject | null): void {
    if (!o) this.follow = null; // closing the card lets go of the object, the view stays put
    this.selected = o;
    this.panelKey = '';
    this.draw();
  }

  /** Select an object and glide to it, zoomed so it fills the view nicely. */
  flyTo(o: SpaceObject): void {
    this.selected = o;
    this.panelKey = '';
    this.follow = o;
    this.homing = false;
    this.anchor = null;
    this.velocity = [0, 0];
    this.target = Math.max(MIN_LOG_W, Math.min(MAX_LOG_W, Math.log10(flyWidth(o))));
    this.loop();
  }

  private hitAt(x: number, y: number): Hit | undefined {
    let best: Hit | undefined;
    let bestD = Infinity;
    for (const h of this.hits) {
      const d = Math.hypot(h.x - x, h.y - y);
      if (d <= h.r && d < bestD) { best = h; bestD = d; }
    }
    return best;
  }

  private loop(): void {
    if (this.raf || !this.active) return;
    const step = () => {
      this.raf = 0;
      if (!this.active) return;
      const diff = this.target - this.logW;
      this.logW += Math.abs(diff) < 1e-3 ? diff : diff * 0.18;
      const W = this.width;
      const { w, h, cx } = this.geom;
      const s = w / W;
      const base = cameraCentre(W);
      let moving = this.logW !== this.target;
      const glide = (goal: [number, number], k: number) => {
        const dx = goal[0] - this.pan[0];
        const dy = goal[1] - this.pan[1];
        if (Math.hypot(dx, dy) * s < 0.3) { this.pan = goal; return false; }
        this.pan = [this.pan[0] + dx * k, this.pan[1] + dy * k];
        return true;
      };
      if (this.follow) {
        moving = glide([this.follow.pos[0] - base[0], this.follow.pos[1] - base[1]], 0.2) || moving;
      } else if (this.homing) {
        const still = glide([0, 0], 0.2);
        if (!still) this.homing = false;
        moving = still || moving;
      } else if (this.anchor) {
        const { sx, sy, wx, wy } = this.anchor;
        this.pan = [wx - (sx - cx) / s - base[0], wy + (sy - h / 2) / s - base[1]];
        if (!moving) this.anchor = null;
      } else if (!this.drag && Math.hypot(...this.velocity) > 0.2) {
        this.pan[0] -= this.velocity[0] / s;
        this.pan[1] += this.velocity[1] / s;
        this.velocity = [this.velocity[0] * 0.9, this.velocity[1] * 0.9];
        moving = true;
      }
      this.draw();
      if (moving) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  /** What Year mode or Known world lets us draw, and how. */
  private status(o: { formed: number; seen?: number; known?: number }): Status | 'not-yet' {
    if (this.mode === 'year') return this.year < o.formed ? 'not-yet' : 'known';
    return statusAt(o as SpaceObject, this.year);
  }

  draw(): void {
    const { canvas, ctx } = this;
    const w = this.parent.clientWidth;
    const h = this.parent.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = this.width;
    const s = w / W;
    const c = this.centre(W);
    // The panel covers the left of the screen: centre the view on what is left of it.
    const cx = w / 2 + (!this.panel.hidden && w > 700 ? (this.panel.offsetWidth + 16) / 2 : 0);
    this.geom = { w, h, cx };
    const toScreen = (p: [number, number]): [number, number] => [cx + (p[0] - c[0]) * s, h / 2 - (p[1] - c[1]) * s];
    const diag = Math.hypot(w, h);
    const onScreen = (x: number, y: number, r: number) => x + r > -40 && x - r < w + 40 && y + r > -40 && y - r < h + 40;
    this.hits = [];
    const labels: Label[] = [];
    const label = (text: string, x: number, y: number, alpha: number, o?: SpaceObject, color = '255,255,255') => {
      if (alpha < 0.3) return;
      ctx.font = '12px system-ui, sans-serif';
      const tw = ctx.measureText(text).width;
      const box = { x: x - 2, y: y - 12, w: tw + 4, h: 16 };
      if (box.x > w || box.x + box.w < 0 || box.y > h || box.y + box.h < 0) return;
      if (labels.some((l) => box.x < l.x + l.w && box.x + box.w > l.x && box.y < l.y + l.h && box.y + box.h > l.y)) return;
      labels.push(box);
      ctx.fillStyle = `rgba(${color},${Math.min(1, alpha)})`;
      ctx.fillText(text, x, y);
      if (o) this.hits.push({ o, x: x + tw / 2, y: y - 4, r: Math.max(12, tw / 2) });
    };

    // Background: black, with a faint star field once there are stars.
    ctx.fillStyle = '#03050b';
    ctx.fillRect(0, 0, w, h);
    const early = this.mode === 'year' && this.year < BIG_BANG + 380_000;
    if (this.mode === 'known' || this.year > BIG_BANG + 150e6) {
      const key = `${w}x${h}@${dpr}`;
      if (this.sky?.key !== key) this.sky = { key, sky: renderSky(w, h, dpr) };
      // Inside the galaxy the sky holds its stars and the band of the Milky Way; from outside
      // only the faint background is left (the band before the Milky Way formed is left out too).
      const inside = 1 - ramp(W, 3e19, 4e20);
      ctx.globalAlpha = 0.45 + 0.55 * inside;
      ctx.drawImage(this.sky.sky.stars, 0, 0, w, h);
      if (inside > 0 && (this.mode === 'known' || this.year >= byId.get('milky-way')!.formed)) {
        ctx.globalAlpha = inside;
        ctx.drawImage(this.sky.sky.band, 0, 0, w, h);
      }
      ctx.globalAlpha = 1;
    }

    const statusOf = new Map<SpaceObject, Status>();
    const alphaFor = (o: SpaceObject, vis: number) => {
      const st = statusOf.get(o)!;
      return vis * (st === 'known' ? 1 : st === 'vague' ? 0.6 : 0.28);
    };
    const name = (o: SpaceObject) => (statusOf.get(o) === 'vague' ? `${o.name} ?` : o.name);
    const showLabel = (o: SpaceObject) => statusOf.get(o) !== 'unknown';

    placeProbes(this.year);
    for (const o of OBJECTS) {
      const st = this.status(o);
      if (st !== 'not-yet') statusOf.set(o, st);
    }

    // The cosmic web: filaments of galaxies, seen when zoomed out past the superclusters.
    const webStatus = this.status({ formed: WEB_FORMED, known: WEB_KNOWN });
    const webVis = ramp(W, 3e24, 3e25);
    if (webStatus !== 'not-yet' && webVis > 0) {
      const a = webVis * (webStatus === 'known' ? 1 : 0.28);
      ctx.strokeStyle = `rgba(130,150,220,${0.22 * a})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const [i, j] of this.web.links) {
        const [x1, y1] = toScreen(this.web.nodes[i]);
        const [x2, y2] = toScreen(this.web.nodes[j]);
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
      ctx.fillStyle = `rgba(190,200,255,${0.6 * a})`;
      for (const n of this.web.nodes) {
        const [x, y] = toScreen(n);
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }

    // You are here: once the Earth is a dot among the planets.
    const earth = byId.get('earth')!;
    if (statusOf.has(earth) && W > 5e11) {
      const [x, y] = toScreen(EARTH_POS);
      if (onScreen(x, y, 0)) {
        ctx.strokeStyle = '#7CFC9A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.moveTo(x - 11, y); ctx.lineTo(x - 4, y);
        ctx.moveTo(x + 4, y); ctx.lineTo(x + 11, y);
        ctx.stroke();
        if (W > 3e14) label(t.youAreHere, x + 12, y - 8, 1, undefined, '124,252,154');
      }
    }

    const order: SpaceObject['kind'][] = [
      'horizon', 'wall', 'supercluster', 'cluster', 'group', 'galaxy', 'nebula', 'belt', 'black-hole', 'star', 'planet', 'dwarf', 'moon', 'probe',
    ];
    const sorted = [...statusOf.keys()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));

    // Orbits first, under everything that moves on them.
    for (const o of sorted) {
      if (!o.orbits) continue;
      const parent = byId.get(o.orbits)!;
      if (!statusOf.has(parent)) continue;
      const R = dist(o.pos, parent.pos);
      const vis = ramp(R / W, 0.003, 0.015);
      if (vis <= 0 || R * s > 2e5) continue;
      const [px, py] = toScreen(parent.pos);
      ctx.strokeStyle = `rgba(160,180,220,${0.3 * alphaFor(o, vis)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, R * s, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const o of sorted) {
      const [x, y] = toScreen(o.pos);
      const r = o.radius * s;
      const fromSun = dist(o.pos, [0, 0]);
      switch (o.kind) {
        case 'horizon': {
          const vis = ramp(o.radius / W, 0.08, 0.3) * (r < 4 * diag ? 1 : 0);
          if (vis <= 0) break;
          const a = alphaFor(o, vis);
          if (o.id === 'cmb') {
            const g = ctx.createRadialGradient(x, y, r * 0.93, x, y, r);
            g.addColorStop(0, 'rgba(255,140,80,0)');
            g.addColorStop(1, `rgba(255,150,90,${0.55 * a})`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.strokeStyle = `rgba(200,165,255,${0.8 * a})`;
            ctx.setLineDash([6, 6]);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          if (showLabel(o)) label(name(o), x - 60, y - r + (o.id === 'cmb' ? 28 : -6), a, o);
          break;
        }
        case 'wall': case 'supercluster': case 'cluster': case 'group': {
          const vis = ramp(o.radius / W, 0.012, 0.05) * ramp(W / o.radius, 0.12, 0.5);
          if (vis <= 0 || !onScreen(x, y, r)) break;
          const a = alphaFor(o, vis);
          ctx.save();
          ctx.translate(x, y);
          if (o.kind === 'wall') { ctx.rotate(0.5); ctx.scale(1, 0.18); }
          ctx.fillStyle = `rgba(143,167,207,${0.08 * a})`;
          ctx.strokeStyle = `rgba(143,167,207,${0.55 * a})`;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.translate(x, y);
          if (o.kind === 'wall') { ctx.rotate(0.5); ctx.scale(1, 0.18); }
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.restore();
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.setLineDash([]);
          if (showLabel(o)) label(name(o), x - r * 0.3, y - (o.kind === 'wall' ? r * 0.2 : r * 0.72), a, o, '190,205,235');
          break;
        }
        case 'galaxy': case 'nebula': {
          const ctxScale = Math.max(o.radius * 4, fromSun * 0.5);
          const vis = ramp(ctxScale / W, 0.003, 0.012) * (o.id === 'milky-way' ? ramp(W / o.radius, 0.01, 0.06) : 1);
          if (vis <= 0 || !onScreen(x, y, r)) break;
          const a = alphaFor(o, vis);
          if (o.id === 'milky-way') drawMilkyWay(ctx, x, y, r, a);
          else if (r > 1.5) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(o.kind === 'nebula' ? 0.3 : -0.6);
            ctx.scale(1, o.kind === 'nebula' ? 0.8 : 0.45);
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
            g.addColorStop(0, hexA(o.color, 0.9 * a));
            g.addColorStop(0.35, hexA(o.color, 0.35 * a));
            g.addColorStop(1, hexA(o.color, 0));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            ctx.fillStyle = hexA(o.color, a);
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          this.hits.push({ o, x, y, r: Math.max(10, Math.min(r * 0.5, 60)) });
          if (showLabel(o)) label(name(o), x + Math.max(4, Math.min(r * 0.6, 200)), y + 4, a, o);
          break;
        }
        case 'belt': {
          const outer = o.radius * s;
          const inner = (o.inner ?? 0) * s;
          const vis = ramp(o.radius / W, 0.004, 0.02) * ramp(W / o.radius, 0.01, 0.06);
          if (vis <= 0 || inner > 3 * diag) break;
          const a = alphaFor(o, vis);
          ctx.fillStyle = hexA(o.color, (o.id === 'oort-cloud' ? 0.1 : 0.16) * a);
          ctx.beginPath();
          ctx.arc(x, y, Math.min(outer, 1e6), 0, Math.PI * 2);
          ctx.arc(x, y, inner, 0, Math.PI * 2, true);
          ctx.fill('evenodd');
          if (showLabel(o)) label(name(o), x + (inner + outer) / 2 * Math.cos(-0.9), y + (inner + outer) / 2 * Math.sin(-0.9), a, o, '200,210,230');
          break;
        }
        default: {
          // Stars, planets, moons, probes, the central black hole.
          let ctxScale: number;
          if (o.orbits) ctxScale = dist(o.pos, byId.get(o.orbits)!.pos);
          else if (o.id === 'sun') ctxScale = 0.5 * LY;
          else if (o.kind === 'black-hole') ctxScale = 3000 * LY;
          else ctxScale = fromSun;
          const vis = ramp(ctxScale / W, 0.003, 0.012);
          if (vis <= 0) break;
          const minPx = o.id === 'sun' ? 6 : o.kind === 'planet' ? 3.5 : o.kind === 'star' ? 3 : 2.5;
          const rr = Math.max(minPx, r);
          if (!onScreen(x, y, rr)) break;
          const a = alphaFor(o, vis);
          if (o.id === 'earth' && r > 8) { this.drawEarth(x, y, r, a); shadeSphere(ctx, x, y, r, toScreen([0, 0]), a * 0.8); }
          else {
            if (o.kind === 'star') {
              const color = kelvinToRgb(o.temperature ?? 5800);
              if (r > 3) drawStellarDisc(ctx, x, y, r, color, a);
              else {
                const lum = Math.log10(o.luminosity ?? 1);
                const core = o.id === 'sun' ? 4.5 : Math.min(5, Math.max(2.4, 3 + lum * 0.5));
                drawStar(ctx, x, y, core, color, a, o.id === 'sun' ? 14 : 9, lum >= -0.2 ? core * 8 : core * 3.5);
              }
              this.hits.push({ o, x, y, r: Math.max(10, r) });
              if (showLabel(o)) label(name(o), x + Math.max(rr, 6) + 4, y + 4, a, o);
              break;
            }
            if (o.kind === 'probe') {
              const flown = voyagerAt(o.id, this.year);
              if (flown) {
                ctx.strokeStyle = `rgba(230,200,110,${0.45 * a})`;
                ctx.setLineDash([3, 4]);
                ctx.lineWidth = 1;
                ctx.beginPath();
                flown.trail.forEach((p, i) => { const [px, py] = toScreen(p); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
                ctx.stroke();
                ctx.setLineDash([]);
              }
              drawProbe(ctx, x, y, toScreen(EARTH_POS), a);
              this.hits.push({ o, x, y, r: 12 });
              if (showLabel(o)) label(name(o), x + 10, y + 4, a, o, '230,210,150');
              break;
            }
            if (o.kind === 'black-hole') {
              const g = ctx.createRadialGradient(x, y, 0, x, y, rr * 3);
              g.addColorStop(0, hexA(o.color, 0.6 * a));
              g.addColorStop(1, hexA(o.color, 0));
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(x, y, rr * 3, 0, Math.PI * 2);
              ctx.fill();
            }
            if (o.id === 'saturn' && rr > 5) {
              ctx.strokeStyle = hexA('#e3cf98', 0.7 * a);
              ctx.lineWidth = Math.max(1, rr * 0.25);
              ctx.beginPath();
              ctx.ellipse(x, y, rr * 2.1, rr * 0.7, -0.35, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = o.kind === 'black-hole' ? `rgba(0,0,0,${a})` : hexA(o.color, a);
            ctx.beginPath();
            ctx.arc(x, y, rr, 0, Math.PI * 2);
            ctx.fill();
            if (rr > 5) shadeSphere(ctx, x, y, rr, toScreen([0, 0]), a);
            if (o.kind === 'black-hole') {
              ctx.strokeStyle = hexA(o.color, a);
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
          }
          this.hits.push({ o, x, y, r: Math.max(10, rr) });
          if (showLabel(o)) label(name(o), x + rr + 4, y + 4, a, o);
        }
      }
    }

    // Selected: a ring around it.
    if (this.selected) {
      const hit = this.hits.find((h) => h.o === this.selected);
      if (hit) {
        ctx.strokeStyle = '#ffd34d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hit.x, hit.y, Math.min(hit.r + 6, 80), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (this.mode === 'known') this.drawFog(toScreen, s, w, h, statusOf);
    if (early) {
      ctx.fillStyle = 'rgba(255,140,60,0.75)';
      ctx.fillRect(0, 0, w, h);
    }
    this.drawScaleBar(w, h, s);
    const [ex, ey] = toScreen(EARTH_POS);
    this.earthOnScreen = Math.abs(ex - cx) < w * 0.3 && Math.abs(ey - h / 2) < h * 0.3;
    this.renderPanel(W, statusOf);
  }

  /** Fog beyond the farthest thing people knew (thick) and the farthest thing they had seen (thin). */
  private drawFog(
    toScreen: (p: [number, number]) => [number, number], s: number, w: number, h: number, statusOf: Map<SpaceObject, Status>,
  ): void {
    let known = 0;
    let seen = 0;
    for (const [o, st] of statusOf) {
      const reach = o.kind === 'horizon' ? o.radius : dist(o.pos, [0, 0]) + (o.kind === 'belt' || o.kind === 'galaxy' ? o.radius : 0);
      if (st === 'known') known = Math.max(known, reach);
      if (st !== 'unknown') seen = Math.max(seen, reach);
    }
    const { ctx } = this;
    const [x, y] = toScreen([0, 0]);
    const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    for (const [r, alpha] of [[known * s * 1.15, FOG.vague], [seen * s * 1.15, FOG.unknown - FOG.vague]] as const) {
      if (r > far) continue;
      ctx.fillStyle = `rgba(${FOG_COLOR},${alpha})`;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2, true);
      ctx.fill('evenodd');
    }
  }

  private drawScaleBar(w: number, h: number, s: number): void {
    const { ctx } = this;
    const target = (w * 0.18) / s;
    const units = [1e3, AU, LY, 1e3 * LY, 1e6 * LY, 1e9 * LY];
    let unit = units[0];
    for (const u of units) if (target / u >= 1) unit = u;
    const n = target / unit;
    const p10 = 10 ** Math.floor(Math.log10(n));
    const nice = (n / p10 >= 5 ? 5 : n / p10 >= 2 ? 2 : 1) * p10;
    const len = nice * unit;
    const px = len * s;
    const x0 = w - px - 24;
    const y0 = h - 140;
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 5); ctx.lineTo(x0, y0); ctx.lineTo(x0 + px, y0); ctx.lineTo(x0 + px, y0 - 5);
    ctx.stroke();
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    const text = formatDistance(len);
    ctx.fillText(text, x0 + px - ctx.measureText(text).width, y0 - 8);
  }

  private drawEarth(x: number, y: number, r: number, a: number): void {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#2f6fb3';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.clip();
    if (this.land) {
      const rad = Math.PI / 180;
      const l0 = this.globe.lng * rad;
      const p0 = this.globe.lat * rad;
      const sp0 = Math.sin(p0), cp0 = Math.cos(p0);
      ctx.fillStyle = '#c9c19a';
      ctx.beginPath();
      for (const ring of this.land) {
        let visible = false;
        const pts: [number, number][] = [];
        for (const [lng, lat] of ring) {
          const l = lng * rad - l0, p = lat * rad;
          const cp = Math.cos(p);
          let px = cp * Math.sin(l);
          let py = cp0 * Math.sin(p) - sp0 * cp * Math.cos(l);
          const front = sp0 * Math.sin(p) + cp0 * cp * Math.cos(l);
          if (front < 0) { const n = Math.hypot(px, py) || 1; px /= n; py /= n; } else visible = true;
          pts.push([x + px * r, y - py * r]);
        }
        if (!visible) continue;
        pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.closePath();
      }
      ctx.fill('evenodd');
    }
    const shade = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    shade.addColorStop(0, 'rgba(255,255,255,0.12)');
    shade.addColorStop(1, 'rgba(0,0,20,0.45)');
    ctx.fillStyle = shade;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
  }

  private renderPanel(W: number, statusOf: Map<SpaceObject, Status>): void {
    // Close up to anything but the Earth and the Moon, the scale is still the Solar System's.
    const level = W < 3e9 && !this.earthOnScreen ? levelAt(1e12) : levelAt(W);
    const visible = this.hits.filter((hh) => statusOf.get(hh.o) !== 'unknown').map((hh) => hh.o);
    const unique = [...new Set(visible)];
    const key = [level.title, this.year, this.mode, this.selected?.id, unique.map((o) => o.id).join()].join('|');
    if (key === this.panelKey) return;
    this.panelKey = key;

    const parts: Node[] = [];
    const o = this.selected;
    if (o) {
      const st = statusOf.get(o);
      const from = o.id === 'earth' ? '' : o.kind === 'horizon' ? formatDistance(o.radius) : formatDistance(dist(o.pos, EARTH_POS));
      const close = el('button', { type: 'button', className: 'space-close', textContent: '×', ariaLabel: t.close });
      close.addEventListener('click', () => this.select(null));
      parts.push(
        el('div', { id: 'space-object' },
          close,
          el('h2', { textContent: o.name }),
          el('p', { className: 'muted', textContent: [KIND_LABEL[o.kind], from && t.fromEarth(from)].filter(Boolean).join(' · ') }),
          el('p', { textContent: o.description }),
          el('p', { className: 'space-discovery' }, el('strong', { textContent: `${t.howWeKnow}: ` }), o.discovery),
          ...(this.mode === 'known' && st !== 'known'
            ? [el('p', { className: 'known-out-of-range', textContent: st === 'vague' ? t.spaceVagueYet(formatYear(this.year)) : t.spaceUnknownYet(formatYear(this.year)) })]
            : []),
          el('p', { className: 'muted', textContent: t.formed(formatYear(o.formed)) }),
          sourceList(o.sources)),
      );
    }

    parts.push(el('h2', { textContent: level.title }), el('p', { textContent: level.description }));
    if (unique.length) {
      const list = el('ul', { className: 'space-visible' });
      for (const v of unique) {
        const b = el('button', { type: 'button', textContent: statusOf.get(v) === 'vague' ? `${v.name} ?` : v.name });
        b.addEventListener('click', () => this.flyTo(v));
        list.append(el('li', {}, b));
      }
      parts.push(el('h3', { textContent: t.spaceOnScreen }), list);
    }

    if (this.mode === 'known') {
      const snap = cosmologyAt(this.year);
      parts.push(el('h3', { textContent: t.spaceKnownTitle(formatYear(this.year)) }));
      if (snap) {
        parts.push(
          el('div', { id: 'known-snapshot' },
            el('div', { className: 'known-snapshot-title', textContent: `${snap.title} (${formatYear(snap.year)})` }),
            el('p', { textContent: snap.note })),
          legend(),
          el('p', { className: 'muted', textContent: t.spaceKnownNote }),
          el('h3', { textContent: t.knownSources }),
          sourceList(snap.sources),
        );
      } else {
        parts.push(el('p', { textContent: t.spaceNoPeople }));
      }
    } else {
      const periods = periodsAt(this.year);
      const { events, current } = eventsNear(this.year, 3, 'cosmos');
      parts.push(el('h3', { textContent: t.spaceYearTitle(formatYear(this.year)) }));
      if (this.year < BIG_BANG + 380_000) parts.push(el('p', { textContent: t.spaceOpaque }));
      if (periods.length) parts.push(el('p', { className: 'muted', textContent: periods.join(' · ') }));
      const list = el('ul', { className: 'deep-events' });
      for (const ev of events) {
        list.append(el('li', { className: ev === current ? 'current' : '' },
          el('span', { className: 'deep-date', textContent: formatYear(ev.year) }),
          el('span', {}, el('strong', { textContent: ev.title }), ` ${ev.note}`)));
      }
      parts.push(list, el('p', { className: 'muted', textContent: t.spaceYearNote }));
    }

    parts.push(el('p', { className: 'muted', textContent: t.spaceHint }));
    this.panel.replaceChildren(...parts);
    this.panel.hidden = false;
  }
}

/** How wide the view gets when flying to an object. */
function flyWidth(o: SpaceObject): number {
  switch (o.kind) {
    case 'planet': case 'moon': case 'dwarf': case 'star': return Math.max(2e7, o.radius * 14);
    case 'probe': return 3e12;
    case 'black-hole': return 3e18;
    case 'belt': return o.radius * 2.6;
    case 'nebula': return o.radius * 8;
    default: return o.radius * 3;
  }
}

/** Day and night on a ball lit by the Sun at screen point `sun`. */
function shadeSphere(
  ctx: CanvasRenderingContext2D, x: number, y: number, r: number, sun: [number, number], a: number,
): void {
  const d = Math.hypot(sun[0] - x, sun[1] - y) || 1;
  const ux = (sun[0] - x) / d, uy = (sun[1] - y) / d;
  const g = ctx.createRadialGradient(x + ux * r * 0.45, y + uy * r * 0.45, r * 0.1, x - ux * r * 0.3, y - uy * r * 0.3, r * 1.25);
  g.addColorStop(0, 'rgba(255,255,255,0.18)');
  g.addColorStop(0.45, 'rgba(0,0,0,0)');
  g.addColorStop(0.75, `rgba(0,0,8,${0.6 * a})`);
  g.addColorStop(1, `rgba(0,0,8,${0.9 * a})`);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}

function legend(): HTMLUListElement {
  const item = (opacity: number, text: string) => {
    const swatch = el('span', { className: 'swatch' });
    swatch.style.background = `color-mix(in srgb, rgb(${FOG_COLOR}) ${Math.round(opacity * 100)}%, #8fa7cf)`;
    return el('li', {}, swatch, el('span', { textContent: text }));
  };
  return el('ul', { className: 'known-legend' },
    item(0, t.spaceLegendKnown), item(FOG.vague, t.spaceLegendVague), item(FOG.unknown, t.spaceLegendUnknown));
}

function hexA(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, alpha))})`;
}

/** A barred spiral seen from above: a warm bulge and bar, two major and two minor arms of young
 * blue stars with pink star-forming knots, and dark dust lanes on their inner edges. */
function drawMilkyWay(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number): void {
  const prev = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,232,190,${0.75 * a})`);
  g.addColorStop(0.08, `rgba(250,215,165,${0.4 * a})`);
  g.addColorStop(0.3, `rgba(170,170,200,${0.1 * a})`);
  g.addColorStop(1, 'rgba(120,130,180,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  const rnd = random(3);
  const pitch = Math.tan(19 * (Math.PI / 180));
  const spiral = (phase: number, rho: number) => phase + Math.log(rho / 0.14) / pitch;
  const along = (phase: number, rho: number, dr = 0): [number, number] => {
    const th = spiral(phase, rho);
    return [x + (rho + dr) * r * Math.cos(th), y + (rho + dr) * r * Math.sin(th)];
  };
  const path = (phase: number, dr: number, from = 0.14) => {
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const [px, py] = along(phase, from + (i / 90) * (1 - from), dr);
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
  };
  ctx.lineCap = 'round';
  for (let arm = 0; arm < 4; arm++) {
    const phase = (arm * Math.PI) / 2 + 0.4;
    const major = arm % 2 === 0; // two major arms (Scutum–Centaurus, Perseus), two minor ones
    // a soft glowing band: several strokes, wide and faint to narrow and brighter
    for (const [wf, al] of [[0.16, 0.025], [0.1, 0.04], [0.05, 0.06]] as const) {
      ctx.strokeStyle = `rgba(185,200,255,${al * (major ? 1 : 0.65) * a})`;
      ctx.lineWidth = r * wf * (major ? 1 : 0.7);
      path(phase, 0);
      ctx.stroke();
    }
    // young stars along the arm
    const n = major ? 1400 : 900;
    for (let i = 0; i < n; i++) {
      const rho = 0.14 + Math.sqrt(rnd()) * 0.86;
      const [px, py] = along(phase + (rnd() - 0.5) * 0.14, rho, (rnd() + rnd() - 1) * 0.035);
      const hot = rnd() > 0.6;
      ctx.fillStyle = hot ? `rgba(160,190,255,${0.55 * a})` : `rgba(255,240,220,${0.35 * (1.1 - rho) * a})`;
      const sz = Math.max(0.6, (r / 700) * (0.6 + rnd()));
      ctx.fillRect(px, py, sz, sz);
    }
    // pink knots of glowing hydrogen, where new stars are born
    for (let i = 0; i < (major ? 26 : 14); i++) {
      const [px, py] = along(phase + (rnd() - 0.5) * 0.1, 0.25 + rnd() * 0.7, (rnd() - 0.5) * 0.03);
      const kr = Math.max(1, r * (0.0025 + rnd() * 0.005));
      const knot = ctx.createRadialGradient(px, py, 0, px, py, kr);
      knot.addColorStop(0, `rgba(255,120,170,${0.55 * a})`);
      knot.addColorStop(1, 'rgba(255,120,170,0)');
      ctx.fillStyle = knot;
      ctx.fillRect(px - kr, py - kr, 2 * kr, 2 * kr);
    }
  }
  // the bar
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.45);
  ctx.scale(1, 0.32);
  const bar = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.16);
  bar.addColorStop(0, `rgba(255,225,175,${0.5 * a})`);
  bar.addColorStop(1, 'rgba(255,225,175,0)');
  ctx.fillStyle = bar;
  ctx.fillRect(-r * 0.16, -r * 0.16, r * 0.32, r * 0.32);
  ctx.restore();
  // dust lanes on the inner edge of each arm
  ctx.globalCompositeOperation = 'source-over';
  for (let arm = 0; arm < 4; arm++) {
    const phase = (arm * Math.PI) / 2 + 0.4;
    ctx.strokeStyle = `rgba(5,4,10,${(arm % 2 === 0 ? 0.2 : 0.12) * a})`;
    ctx.lineWidth = Math.max(1, r * 0.01);
    path(phase - 0.05, -0.018, 0.3);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.globalCompositeOperation = prev;
}

/** Nodes scattered through the observable universe, each linked to its nearest neighbours. */
function makeWeb(rnd: () => number): { nodes: [number, number][]; links: [number, number][] } {
  const R = 44e9 * LY;
  const nodes: [number, number][] = [];
  // Knots (clusters) of a few nodes each: linking nearest neighbours then gives filaments and voids.
  for (let k = 0; k < 160; k++) {
    const rho = Math.sqrt(rnd()) * R;
    const th = rnd() * Math.PI * 2;
    const cx = EARTH_POS[0] + rho * Math.cos(th);
    const cy = EARTH_POS[1] + rho * Math.sin(th);
    const n = 2 + Math.floor(rnd() * 5);
    for (let i = 0; i < n; i++) nodes.push([cx + (rnd() - 0.5) * 0.06 * R, cy + (rnd() - 0.5) * 0.06 * R]);
  }
  const links: [number, number][] = [];
  nodes.forEach((n, i) => {
    const near = nodes
      .map((m, j) => [j, dist(n, m)] as const)
      .filter(([j]) => j !== i)
      .sort((p, q) => p[1] - q[1])
      .slice(0, 3);
    for (const [j] of near) if (j > i) links.push([i, j]);
  });
  return { nodes, links };
}


// Photographic-looking stars: blackbody colours, a bright core with a soft halo and, for the
// brightest, the four diffraction spikes a telescope's mirror supports add to every photo.
// The background sky (stars, the band of the Milky Way with its dust lanes, faint nebulae) is
// rendered once per size into an offscreen canvas.

export type Rgb = [number, number, number];

/** Colour of a blackbody at `kelvin` (Tanner Helland's fit to the CIE data), 1,000 to 40,000 K. */
export function kelvinToRgb(kelvin: number): Rgb {
  const t = Math.min(40000, Math.max(1000, kelvin)) / 100;
  const clamp = (v: number) => Math.round(Math.min(255, Math.max(0, v)));
  const r = t <= 66 ? 255 : 329.698727446 * (t - 60) ** -0.1332047592;
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * (t - 60) ** -0.0755148492;
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  return [clamp(r), clamp(g), clamp(b)];
}

const rgba = ([r, g, b]: Rgb, a: number) => `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
/** Towards white: the core of a bright star saturates the "film". */
const whiten = ([r, g, b]: Rgb, f: number): Rgb => [r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f];

/**
 * A point-like star. `core` is the radius of the saturated core (px), `glow` how far the halo
 * reaches as a multiple of it, `spikes` the length of the diffraction spikes (0 for none).
 */
export function drawStar(
  ctx: CanvasRenderingContext2D, x: number, y: number, core: number, color: Rgb, alpha = 1, glow = 6, spikes = 0,
): void {
  const prev = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  const R = core * glow;
  const halo = ctx.createRadialGradient(x, y, 0, x, y, R);
  halo.addColorStop(0, rgba(whiten(color, 0.6), 0.55 * alpha));
  halo.addColorStop(0.08, rgba(color, 0.35 * alpha));
  halo.addColorStop(0.3, rgba(color, 0.09 * alpha));
  halo.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  if (spikes > 0) {
    for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
      const g = ctx.createLinearGradient(x - dx * spikes, y - dy * spikes, x + dx * spikes, y + dy * spikes);
      g.addColorStop(0, rgba(color, 0));
      g.addColorStop(0.5, rgba(whiten(color, 0.4), 0.4 * alpha));
      g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g;
      const thick = Math.max(0.6, core * 0.22);
      if (dx) ctx.fillRect(x - spikes, y - thick / 2, 2 * spikes, thick);
      else ctx.fillRect(x - thick / 2, y - spikes, thick, 2 * spikes);
    }
  }
  const c = ctx.createRadialGradient(x, y, 0, x, y, core);
  c.addColorStop(0, rgba([255, 255, 255], alpha));
  c.addColorStop(0.55, rgba(whiten(color, 0.75), alpha));
  c.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y, core, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = prev;
}

/** A star big enough to show its disc: limb darkening, a hot rim and a corona. */
export function drawStellarDisc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: Rgb, alpha = 1): void {
  const prev = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  const corona = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 4);
  corona.addColorStop(0, rgba(whiten(color, 0.3), 0.45 * alpha));
  corona.addColorStop(0.25, rgba(color, 0.12 * alpha));
  corona.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = corona;
  ctx.fillRect(x - 4 * r, y - 4 * r, 8 * r, 8 * r);
  ctx.globalCompositeOperation = prev;
  // limb darkening: bright and white in the middle, deeper and redder towards the edge
  const disc = ctx.createRadialGradient(x, y, 0, x, y, r);
  const edge: Rgb = [color[0] * 0.85, color[1] * 0.55, color[2] * 0.35];
  disc.addColorStop(0, rgba(whiten(color, 0.8), alpha));
  disc.addColorStop(0.6, rgba(whiten(color, 0.35), alpha));
  disc.addColorStop(0.9, rgba(color, alpha));
  disc.addColorStop(1, rgba(edge, alpha));
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // granulation: faint mottling of the surface
  if (r > 25) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    const rnd = seeded(11);
    const n = Math.min(900, Math.round(r * r * 0.05));
    for (let i = 0; i < n; i++) {
      const rho = Math.sqrt(rnd()) * r;
      const th = rnd() * Math.PI * 2;
      ctx.fillStyle = rnd() > 0.5 ? rgba([255, 255, 230], 0.07 * alpha) : rgba(edge, 0.09 * alpha);
      const s = r * (0.015 + rnd() * 0.025);
      ctx.beginPath();
      ctx.arc(x + rho * Math.cos(th), y + rho * Math.sin(th), s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Temperatures of field stars: mostly cool orange and yellow, a few hot blue-white ones. */
function fieldTemperature(rnd: () => number): number {
  const u = rnd();
  if (u < 0.45) return 3300 + rnd() * 1500; // K and M
  if (u < 0.8) return 4800 + rnd() * 1400; // G
  if (u < 0.94) return 6200 + rnd() * 2000; // F and A
  return 9000 + rnd() * 16000; // B
}

const gauss = (rnd: () => number) => (rnd() + rnd() + rnd() + rnd() - 2) / 2;

export interface Sky {
  /** All stars, as seen from anywhere inside a galaxy. */
  stars: HTMLCanvasElement;
  /** The band of the Milky Way, seen from inside it. */
  band: HTMLCanvasElement;
}

/** The night sky, `w` × `h` CSS pixels at `dpr`. */
export function renderSky(w: number, h: number, dpr: number): Sky {
  const make = () => {
    const c = document.createElement('canvas');
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    return { c, ctx };
  };
  const rnd = seeded(2027);
  // The band runs diagonally across the view.
  const angle = -0.42;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const bandAt = (t: number, off: number): [number, number] => [w / 2 + t * cos - off * sin, h / 2 + t * sin + off * cos];
  const span = Math.hypot(w, h) / 2;
  const width = Math.min(w, h) * 0.16;

  const stars = make();
  const count = Math.round((w * h) / 450);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    // apparent brightness follows a steep power law: a few bright stars, very many faint ones
    const b = rnd() ** 9;
    const color = kelvinToRgb(fieldTemperature(rnd));
    if (b < 0.04) {
      stars.ctx.fillStyle = rgba(whiten(color, 0.5), 0.2 + b * 10);
      stars.ctx.fillRect(x, y, 0.8, 0.8);
    } else {
      const core = 0.5 + b * 1.3;
      drawStar(stars.ctx, x, y, core, color, Math.min(1, 0.35 + b), 3 + b * 3, b > 0.6 ? 4 + b * 9 : 0);
    }
  }

  const band = make();
  const g = band.ctx;
  // diffuse glow of unresolved stars, brighter towards the middle of the band
  for (let i = 0; i < 70; i++) {
    const t = (rnd() * 2 - 1) * span;
    const off = gauss(rnd) * width * 0.6;
    const [x, y] = bandAt(t, off);
    const r = width * (0.5 + rnd() * 0.9);
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    const warm = rnd() > 0.5;
    glow.addColorStop(0, warm ? 'rgba(255,236,205,0.07)' : 'rgba(205,220,255,0.06)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // countless faint stars packed into the band
  for (let i = 0; i < count * 1.4; i++) {
    const t = (rnd() * 2 - 1) * span;
    const off = gauss(rnd) * width * 0.7;
    const [x, y] = bandAt(t, off);
    const color = whiten(kelvinToRgb(fieldTemperature(rnd)), 0.4);
    g.fillStyle = rgba(color, 0.12 + rnd() * 0.35);
    g.fillRect(x, y, 0.8, 0.8);
  }
  // reddish glowing gas and the dark dust lanes along the middle
  for (let i = 0; i < 10; i++) {
    const [x, y] = bandAt((rnd() * 2 - 1) * span * 0.8, gauss(rnd) * width * 0.4);
    const r = width * (0.15 + rnd() * 0.25);
    const neb = g.createRadialGradient(x, y, 0, x, y, r);
    neb.addColorStop(0, 'rgba(255,95,120,0.07)');
    neb.addColorStop(1, 'rgba(255,95,120,0)');
    g.fillStyle = neb;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.globalCompositeOperation = 'destination-out';
  // dust: many small soft clouds, stretched along the band, thickest along its middle
  for (let i = 0; i < 420; i++) {
    const t = (rnd() * 2 - 1) * span;
    const off = gauss(rnd) * width * 0.22;
    const [x, y] = bandAt(t, off);
    const r = width * (0.03 + rnd() ** 2 * 0.14);
    g.save();
    g.translate(x, y);
    g.rotate(angle + (rnd() - 0.5) * 0.6);
    g.scale(2 + rnd() * 2, 1);
    const dust = g.createRadialGradient(0, 0, 0, 0, 0, r);
    dust.addColorStop(0, `rgba(0,0,0,${0.12 + rnd() * 0.2})`);
    dust.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = dust;
    g.fillRect(-r, -r, 2 * r, 2 * r);
    g.restore();
  }
  g.globalCompositeOperation = 'source-over';
  return { stars: stars.c, band: band.c };
}

import * as maplibregl from 'maplibre-gl';
import type { LayerSpecification } from 'maplibre-gl';
import { formatYear } from '../format';
import { t } from '../strings';
import { fogFor } from './fog';
import { VIEWPOINTS, pickViewpoint, snapshotAt, type Viewpoint } from './viewpoints';

export const KNOWN_SOURCE = 'known-world';
export const KNOWN_MIN_YEAR = -500;
/** Known world reaches back to the first people (the Humankind view) on the slider's deep-time stretch. */
export { FIRST_HUMANS as KNOWN_DEEP_FROM } from '../deep-time/scale';
export const KNOWN_START_YEAR = 1500;
const FOG = '#1b2333';
export const FOG_OPACITY = { unknown: 0.78, vague: 0.42 } as const;

// Drawn over the borders, under the pin-mode contours. Antialiasing off: the cells share edges,
// and antialiased edges of two translucent fills would show as faint seams.
export const knownWorldLayers: LayerSpecification[] = [
  {
    id: 'known-fog', type: 'fill', source: KNOWN_SOURCE, layout: { visibility: 'none' },
    paint: {
      'fill-color': FOG,
      'fill-antialias': false,
      'fill-opacity': ['match', ['get', 'status'], 'vague', FOG_OPACITY.vague, FOG_OPACITY.unknown],
    },
  },
];
export const emptyFog = { type: 'FeatureCollection', features: [] } as const;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function legendItem(opacity: number, label: string): HTMLLIElement {
  const swatch = el('span', { className: 'swatch' });
  // the fog over a light land colour, as on the map
  swatch.style.background = `color-mix(in srgb, ${FOG} ${Math.round(opacity * 100)}%, #e8e4d8)`;
  return el('li', {}, swatch, el('span', { textContent: label }));
}

/** "Knowledge of the world": fogs the map outside what people of one place knew in a given year. */
export class KnownWorld {
  viewpoint: Viewpoint;
  private marker = new maplibregl.Marker({ color: '#c47f00' });
  private year = 0;

  constructor(private map: maplibregl.Map, private panel: HTMLElement, initial?: string | null) {
    this.viewpoint = VIEWPOINTS.find((v) => v.id === initial) ?? VIEWPOINTS.find((v) => v.id === 'europe')!;
  }

  show(year: number): void {
    this.year = year;
    this.map.setLayoutProperty('known-fog', 'visibility', 'visible');
    this.marker.setLngLat(this.viewpoint.home.lngLat).addTo(this.map);
    const { snapshot, inRange } = snapshotAt(this.viewpoint, year);
    (this.map.getSource(KNOWN_SOURCE) as maplibregl.GeoJSONSource).setData(fogFor(snapshot) as never);
    this.render(snapshot, inRange);
  }

  hide(): void {
    this.map.setLayoutProperty('known-fog', 'visibility', 'none');
    this.marker.remove();
  }

  select(id: string): void {
    this.viewpoint = VIEWPOINTS.find((v) => v.id === id) ?? this.viewpoint;
    this.show(this.year);
  }

  /** A click on the map: the people living nearest to it. */
  pickNear(lng: number, lat: number): void {
    this.viewpoint = pickViewpoint(lng, lat, this.year);
    this.show(this.year);
  }

  private render(snapshot: Viewpoint['snapshots'][number], inRange: boolean): void {
    const v = this.viewpoint;
    const select = el('select', { id: 'known-viewpoint', ariaLabel: t.knownViewpoint });
    for (const option of VIEWPOINTS) {
      const span = `${formatYear(option.snapshots[0].year)}–${option.until >= 3000 ? t.present : formatYear(option.until)}`;
      select.append(el('option', { value: option.id, textContent: `${option.name} (${span})`, selected: option === v }));
    }
    select.addEventListener('change', () => this.select(select.value));

    const sources = el('ul', { className: 'known-sources' });
    for (const s of snapshot.sources) {
      sources.append(el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', textContent: s.title })));
    }

    this.panel.replaceChildren(
      el('h2', { textContent: t.knownTitle(formatYear(this.year)) }),
      el('label', { className: 'known-pick' }, `${t.knownViewpoint}: `, select),
      el('p', { className: 'muted known-hint', textContent: t.knownHint }),
      ...(inRange ? [] : [el('p', { className: 'known-out-of-range', textContent: t.knownOutOfRange(formatYear(snapshot.year)) })]),
      el('div', { id: 'known-snapshot' },
        el('div', { className: 'known-snapshot-title', textContent: `${snapshot.title} (${formatYear(snapshot.year)})` }),
        el('p', { textContent: snapshot.note })),
      el('ul', { className: 'known-legend' },
        ...(v.settlement
          ? [legendItem(0, t.humanKnown), legendItem(FOG_OPACITY.vague, t.humanVague), legendItem(FOG_OPACITY.unknown, t.humanUnknown)]
          : [legendItem(0, t.knownKnown), legendItem(FOG_OPACITY.vague, t.knownVague), legendItem(FOG_OPACITY.unknown, t.knownUnknown)])),
      el('h3', { textContent: t.knownSources }),
      sources,
      el('p', { className: 'muted', textContent: t.knownApprox }),
    );
    this.panel.hidden = false;
  }
}

import * as maplibregl from 'maplibre-gl';
import { formatYear } from '../format';
import { t } from '../strings';
import { eventsNear, periodsAt, ago, type DeepEvent } from './events';

/** The Earth formed 4.54 billion years ago: before that there is nothing to draw on the map. */
export const EARTH_FORMED = ago(4.54e9);

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** Year mode before the borders data starts: what happened around the shown year, with markers. */
export class DeepTime {
  private markers: maplibregl.Marker[] = [];
  visible = false;

  constructor(private map: maplibregl.Map, private panel: HTMLElement) {}

  show(year: number, bordersFrom: number): void {
    this.visible = true;
    this.clearMarkers();
    const { events, current } = year < EARTH_FORMED ? { events: [], current: undefined } : eventsNear(year, 5, 'earth');
    for (const ev of events) {
      if (!ev.lngLat) continue;
      const node = el('div', { className: `deep-marker${ev === current ? ' current' : ''}`, title: ev.title },
        el('span', { className: 'deep-dot' }), el('span', { className: 'deep-label', textContent: ev.title }));
      node.addEventListener('click', (e) => { e.stopPropagation(); this.focus(ev); });
      this.markers.push(new maplibregl.Marker({ element: node, anchor: 'left', offset: [-6, 0] }).setLngLat(ev.lngLat).addTo(this.map));
    }
    this.render(year, bordersFrom, events, current);
  }

  hide(): void {
    if (!this.visible) return;
    this.visible = false;
    this.clearMarkers();
  }

  private focus(ev: DeepEvent): void {
    const item = this.panel.querySelector<HTMLElement>(`[data-event="${CSS.escape(ev.title)}"]`);
    item?.scrollIntoView({ block: 'nearest' });
    for (const li of this.panel.querySelectorAll('.deep-events li')) li.classList.toggle('current', li === item);
    if (ev.lngLat) this.map.easeTo({ center: ev.lngLat });
  }

  private clearMarkers(): void {
    for (const m of this.markers) m.remove();
    this.markers = [];
  }

  private render(year: number, bordersFrom: number, events: DeepEvent[], current: DeepEvent | undefined): void {
    const list = el('ul', { className: 'deep-events' });
    for (const ev of events) {
      const sources = el('span', { className: 'deep-sources' });
      ev.sources.forEach((s, i) => sources.append(i ? ', ' : '', el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', textContent: s.title })));
      const li = el('li', { className: ev === current ? 'current' : '' },
        el('span', { className: 'deep-date', textContent: formatYear(ev.year) }),
        el('span', {}, el('strong', { textContent: ev.title }), ` ${ev.note} `, sources));
      li.dataset.event = ev.title;
      if (ev.lngLat) {
        li.classList.add('has-place');
        li.addEventListener('click', () => this.focus(ev));
      }
      list.append(li);
    }
    const periods = periodsAt(year);
    this.panel.replaceChildren(
      el('h2', { textContent: t.deepTitle(formatYear(year)) }),
      ...(periods.length ? [el('p', { className: 'muted deep-periods', textContent: periods.join(' · ') })] : []),
      ...(year < EARTH_FORMED
        ? [el('p', { textContent: t.deepNoEarth })]
        : [
          el('p', { className: 'muted', textContent: t.deepNoBorders(formatYear(bordersFrom)) + (year < ago(1e6) ? ` ${t.deepContinents}` : '') }),
          el('h3', { textContent: t.deepWhatHappened }),
          list,
          el('p', { className: 'muted', textContent: t.deepSpaceHint }),
        ]),
    );
    this.panel.hidden = false;
  }
}

// Natural Earth land (public domain, via the world-atlas package), loaded on demand: the map needs
// it before the borders data starts (no polities to draw the land), the space view for the globe.
import { feature } from 'topojson-client';

export type LandRings = [number, number][][][]; // MultiPolygon coordinates

export interface LandCollection {
  type: 'FeatureCollection';
  features: { type: 'Feature'; properties: object; geometry: { type: 'MultiPolygon' | 'Polygon'; coordinates: unknown } }[];
}

const cache = new Map<string, Promise<LandCollection>>();

export function loadLand(resolution: '110m' | '50m'): Promise<LandCollection> {
  let pending = cache.get(resolution);
  if (!pending) {
    const json = resolution === '50m' ? import('world-atlas/land-50m.json') : import('world-atlas/land-110m.json');
    pending = json.then((m) => {
      const topology = (m as { default: unknown }).default as Parameters<typeof feature>[0];
      const land = feature(topology, (topology as unknown as { objects: { land: never } }).objects.land);
      return ('features' in land ? land : { type: 'FeatureCollection', features: [land] }) as unknown as LandCollection;
    });
    cache.set(resolution, pending);
  }
  return pending;
}

/** All outer and inner rings of the land as [lng, lat] lists. */
export function landRings(land: LandCollection): [number, number][][] {
  const rings: [number, number][][] = [];
  for (const f of land.features) {
    const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as LandRings;
    for (const poly of polys) for (const ring of poly) rings.push(ring);
  }
  return rings;
}

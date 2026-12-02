import { CELLS } from './cell-data';
import type { Cells, MultiPolygon } from './cells';
import { REGION_IDS, type RegionId } from './regions';
import type { Snapshot } from './viewpoints';

export type Status = 'known' | 'vague' | 'unknown';
type Geom = MultiPolygon;

export interface FogFeature {
  type: 'Feature';
  properties: { status: 'unknown' | 'vague'; region: string };
  geometry: { type: 'MultiPolygon'; coordinates: Geom };
}
export interface FogCollection {
  type: 'FeatureCollection';
  features: FogFeature[];
}

export function statusOf(snapshot: Snapshot, id: RegionId): Status {
  if (snapshot.known.includes(id)) return 'known';
  return snapshot.vague.includes(id) ? 'vague' : 'unknown';
}

/** Fog over what a snapshot did not know: thick where unknown, thin where only heard of. */
export function fogFor(snapshot: Snapshot, cells: Cells = CELLS): FogCollection {
  const features: FogFeature[] = [];
  const add = (status: 'unknown' | 'vague', region: string, coordinates: Geom) => {
    if (coordinates.length) {
      features.push({ type: 'Feature', properties: { status, region }, geometry: { type: 'MultiPolygon', coordinates } });
    }
  };
  for (const id of REGION_IDS) {
    const status = statusOf(snapshot, id);
    if (status !== 'known') add(status, id, cells.regions[id]);
  }
  add('unknown', 'rest', cells.rest);
  return { type: 'FeatureCollection', features };
}

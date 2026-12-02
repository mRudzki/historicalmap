/// <reference types="node" />
// Turns the overlapping hand-drawn regions into disjoint cells, once, at development time
// (`npm run known-world:cells -w apps/web` writes cell-data.ts). Disjoint cells let the map shade
// each one by its status without any geometry work in the browser, and without double-shaded overlaps.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { difference, intersection, setPrecision, union, type Geom } from 'polyclip-ts';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import { REGIONS, REGION_IDS, type Region, type RegionId } from './regions';

export type MultiPolygon = [number, number][][][];
export interface Cells {
  /** Each region minus the regions it yields to (land, then seas, then oceans). */
  regions: Record<RegionId, MultiPolygon>;
  /** The rest of the world, covered by no region: always unknown. */
  rest: MultiPolygon;
}

type BBox = [number, number, number, number];
const WORLD: Geom = [[[[-180, -90], [180, -90], [180, 90], [-180, 90], [-180, -90]]]];
const geomOf = (id: RegionId): Geom => REGIONS[id].polygons.map((ring) => [[...ring, ring[0]]]);
const bboxOf = (id: RegionId): BBox => {
  const pts = REGIONS[id].polygons.flat();
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const overlap = (a: BBox, b: BBox) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
const round = (geom: Geom): MultiPolygon =>
  (geom as MultiPolygon).map((poly) =>
    poly.map((ring) => ring.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4] as [number, number])));

/** Natural Earth 1:110m land (public domain), from the world-atlas package. */
function naturalEarthLand(): Geom {
  const path = createRequire(import.meta.url).resolve('world-atlas/land-110m.json');
  const topo = JSON.parse(readFileSync(path, 'utf8')) as Topology;
  const land = feature(topo, topo.objects.land) as unknown as { features: { geometry: { type: string; coordinates: unknown } }[] };
  const polys: [number, number][][][] = [];
  for (const f of land.features) {
    if (f.geometry.type === 'Polygon') polys.push(f.geometry.coordinates as [number, number][][]);
    else polys.push(...(f.geometry.coordinates as [number, number][][][]));
  }
  return polys;
}

/**
 * The region of the given kinds closest to a gap piece: the one touching it at the most corners,
 * else the one with the nearest corner. Kinds are tried in order (a sea before an ocean).
 */
function nearest(part: MultiPolygon[number], regions: Record<RegionId, MultiPolygon>, kinds: Region['kind'][]): RegionId | null {
  const pts = part.flat();
  const keys = new Set(pts.map(([x, y]) => `${x},${y}`));
  for (const kind of kinds) {
    let best: { id: RegionId; shared: number; dist: number } | null = null;
    for (const id of REGION_IDS) {
      if (REGIONS[id].kind !== kind) continue;
      const corners = regions[id].flat(2);
      const shared = corners.filter(([x, y]) => keys.has(`${x},${y}`)).length;
      let dist = Infinity;
      if (!shared) for (const [x, y] of corners) for (const [px, py] of pts) dist = Math.min(dist, (x - px) ** 2 + (y - py) ** 2);
      if (!best || shared > best.shared || (shared === best.shared && dist < best.dist)) best = { id, shared, dist };
    }
    // a sea only takes water it touches; otherwise the next kind (the ocean) may
    if (best && (best.shared > 0 || kind === kinds[kinds.length - 1])) return best.id;
  }
  return null;
}

export function computeCells(): Cells {
  // Hand-drawn rings share vertices and edges; snapping avoids the clipper's floating-point failures.
  setPrecision(1e-7);
  const order = (['land', 'sea', 'ocean'] as const).flatMap((kind) => REGION_IDS.filter((id) => REGIONS[id].kind === kind));
  const regions = {} as Record<RegionId, MultiPolygon>;
  order.forEach((id, i) => {
    const box = bboxOf(id);
    const earlier = order.slice(0, i).filter((other) => overlap(bboxOf(other), box)).map(geomOf);
    regions[id] = round(earlier.length ? difference(geomOf(id), ...earlier) : geomOf(id));
  });
  const all = order.map(geomOf);
  // The hand-drawn outlines leave gaps between them (Qinghai, the Sea of Japan with the Amur
  // coast, the Gulf of Mexico...). Left alone they would stay fogged even in a fully known world.
  // Each gap is cut along the real coastline: its land joins the nearest land region, its water
  // the nearest sea (else ocean), so a known sea never uncovers an unknown coast.
  const gaps = difference(WORLD, union(all[0], ...all.slice(1)));
  const land = naturalEarthLand();
  const landParts = round(intersection(gaps, land));
  const waterParts = round(difference(gaps, land));
  const additions = new Map<RegionId, MultiPolygon>();
  const rest: MultiPolygon = [];
  const assign = (part: MultiPolygon[number], kinds: Region['kind'][]) => {
    const id = nearest(part, regions, kinds);
    if (id) additions.set(id, [...(additions.get(id) ?? []), part]);
    else rest.push(part);
  };
  for (const part of landParts) assign(part, ['land']);
  for (const part of waterParts) assign(part, ['sea', 'ocean']);
  for (const [id, parts] of additions) regions[id] = round(union(regions[id], parts));
  // keep the key order of REGIONS so the file diffs nicely
  const sorted = Object.fromEntries(REGION_IDS.map((id) => [id, regions[id]])) as Record<RegionId, MultiPolygon>;
  return { regions: sorted, rest };
}

/** The source of cell-data.ts. */
export function cellDataSource(cells: Cells): string {
  return [
    '// Generated by `npm run known-world:cells -w apps/web` from regions.ts. Do not edit.',
    "import type { Cells } from './cells';",
    '',
    `export const CELLS: Cells = ${JSON.stringify(cells)};`,
    '',
  ].join('\n');
}

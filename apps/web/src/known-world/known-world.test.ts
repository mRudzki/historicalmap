import { describe, expect, it } from 'vitest';
import { CELLS } from './cell-data';
import { cellDataSource, computeCells, type MultiPolygon } from './cells';
import { fogFor, statusOf } from './fog';
import { REGIONS, REGION_IDS } from './regions';
import { VIEWPOINTS, pickViewpoint, snapshotAt } from './viewpoints';

// Even-odd ray casting over every ring of a MultiPolygon.
function contains(geom: MultiPolygon, [x, y]: [number, number]): boolean {
  let inside = false;
  for (const polygon of geom) {
    for (const ring of polygon) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
    }
  }
  return inside;
}
const regionAt = (point: [number, number]) => REGION_IDS.find((id) => contains(CELLS.regions[id], point));

describe('known-world data', () => {
  it('every snapshot is sourced, in chronological order and inside its viewpoint', () => {
    for (const v of VIEWPOINTS) {
      expect(v.snapshots.length).toBeGreaterThan(0);
      v.snapshots.forEach((s, i) => {
        expect(s.sources.length, `${v.id} ${s.year}`).toBeGreaterThan(0);
        for (const src of s.sources) expect(src.url).toMatch(/^https:\/\//);
        expect(s.year).toBeLessThanOrEqual(v.until);
        if (i > 0) expect(s.year).toBeGreaterThan(v.snapshots[i - 1].year);
        for (const id of [...s.known, ...s.vague]) expect(REGIONS[id], id).toBeDefined();
      });
    }
  });

  it('viewpoint ids are unique', () => {
    expect(new Set(VIEWPOINTS.map((v) => v.id)).size).toBe(VIEWPOINTS.length);
  });

  it('region rings are open, valid lon/lat and have at least three points', () => {
    for (const id of REGION_IDS) {
      for (const ring of REGIONS[id].polygons) {
        expect(ring.length, id).toBeGreaterThanOrEqual(3);
        expect(ring[0], id).not.toEqual(ring[ring.length - 1]);
        for (const [lng, lat] of ring) {
          expect(Math.abs(lng), id).toBeLessThanOrEqual(180);
          expect(Math.abs(lat), id).toBeLessThanOrEqual(90);
        }
      }
    }
  });

  it("each viewpoint's home is known and unfogged in every snapshot", () => {
    for (const v of VIEWPOINTS) {
      const home = regionAt(v.home.lngLat);
      expect(home, v.id).toBeDefined();
      for (const s of v.snapshots) {
        expect(statusOf(s, home!), `${v.id} ${s.year}`).toBe('known');
        for (const f of fogFor(s).features) expect(contains(f.geometry.coordinates, v.home.lngLat), `${v.id} ${s.year}`).toBe(false);
      }
    }
  });

  it('a land region beats a sea drawn over it', () => {
    expect(regionAt([12.5, 41.9])).toBe('italy'); // the Mediterranean outline overlaps the Italian coast
    expect(regionAt([18, 34])).toBe('mediterranean');
  });

  it('Western European knowledge only grows after 1000 (apart from lost Norse Greenland and Vinland)', () => {
    const europe = VIEWPOINTS.find((v) => v.id === 'europe')!;
    const forgotten = new Set(['canada_east', 'atlantic_north']); // Vinland, faded after the Norse
    for (let i = 2; i < europe.snapshots.length; i++) {
      const before = new Set([...europe.snapshots[i - 1].known, ...europe.snapshots[i - 1].vague]);
      const after = new Set([...europe.snapshots[i].known, ...europe.snapshots[i].vague]);
      for (const id of before) {
        if (!forgotten.has(id)) expect(after.has(id), `${id} lost in ${europe.snapshots[i].year}`).toBe(true);
      }
    }
  });

  it('nothing is left fogged in a fully known world: the gaps between outlines belong to a region', () => {
    for (const v of VIEWPOINTS.filter((view) => view.until >= 3000)) {
      const last = v.snapshots[v.snapshots.length - 1];
      expect(fogFor(last).features, v.id).toEqual([]);
    }
  });

  it('gaps between the outlines go to land on land and to a sea on water', () => {
    const land = (p: [number, number]) => REGIONS[regionAt(p)!].kind;
    for (const [name, p] of [
      ['Vladivostok', [131.9, 43.1]], ['Khabarovsk', [135.1, 48.5]], ['New Orleans', [-90.07, 29.95]],
      ['Halifax', [-63.6, 44.65]], ['Aden', [45.03, 12.8]], ['Xining', [101.8, 36.6]],
    ] as [string, [number, number]][]) expect(land(p), name).toBe('land');
    expect(REGIONS[regionAt([135, 40])!].kind, 'Sea of Japan').not.toBe('land');
    expect(REGIONS[regionAt([-90, 25])!].kind, 'Gulf of Mexico').not.toBe('land');
  });

  it('modern China knows Tibet', () => {
    const china = VIEWPOINTS.find((v) => v.id === 'china')!;
    expect(statusOf(snapshotAt(china, 1900).snapshot, 'tibet')).toBe('known');
    expect(statusOf(snapshotAt(china, 2026).snapshot, 'antarctica')).toBe('known');
  });

  it('the generated cells match the regions (run `npm run known-world:cells -w apps/web`)', () => {
    expect(cellDataSource(computeCells())).toBe(cellDataSource(CELLS));
  }, 30_000);
});

describe('snapshotAt', () => {
  const china = VIEWPOINTS.find((v) => v.id === 'china')!;
  it('picks the latest snapshot that started by the year', () => {
    expect(snapshotAt(china, 1300).snapshot.year).toBe(1225);
    expect(snapshotAt(china, 1225).snapshot.year).toBe(1225);
    expect(snapshotAt(china, 1224).snapshot.year).toBe(650);
  });
  it('falls back to the first snapshot before the record starts, and says so', () => {
    expect(snapshotAt(china, -1000)).toMatchObject({ snapshot: { year: -400 }, inRange: false });
    expect(snapshotAt(china, 2000).inRange).toBe(true);
  });
});

describe('pickViewpoint', () => {
  it('chooses the closest home', () => {
    expect(pickViewpoint(116.4, 39.9, 1400).id).toBe('china'); // Beijing
    expect(pickViewpoint(-77, -12, 1520).id).toBe('inca'); // Lima
    expect(pickViewpoint(-99, 19, 1500).id).toBe('aztec'); // Mexico City
  });
  it('prefers people with a record for the year, unless the others are far away', () => {
    expect(pickViewpoint(23.7, 38, -300).id).toBe('greco-roman'); // Athens in antiquity
    expect(pickViewpoint(12.5, 41.9, 1500).id).toBe('europe'); // Rome in 1500: Greeks-and-Romans ends in 799
    expect(pickViewpoint(110, 30, -450).id).toBe('china'); // China before its first record is still China
  });
});

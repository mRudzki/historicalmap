import { describe, expect, it } from 'vitest';
import { cosmologyAt, COSMOLOGY } from './cosmology';
import { AU, EARTH_POS, GALACTIC_CENTRE, LY, OBJECTS, byId, formatDistance, levelAt, statusAt } from './objects';
import { cameraCentre } from './view';

describe('space objects', () => {
  it('each has a description, how it was found, a source, and was known no earlier than seen', () => {
    for (const o of OBJECTS) {
      expect(o.description.length, o.id).toBeGreaterThan(40);
      expect(o.discovery.length, o.id).toBeGreaterThan(20);
      expect(o.sources.length, o.id).toBeGreaterThan(0);
      if (o.seen !== undefined && o.known !== undefined) expect(o.known, o.id).toBeGreaterThanOrEqual(o.seen);
      if (o.known !== undefined) expect(o.known, o.id).toBeGreaterThanOrEqual(o.formed);
    }
  });
  it('knowledge follows history', () => {
    expect(statusAt(byId.get('uranus')!, 1700)).toBe('vague');
    expect(statusAt(byId.get('uranus')!, 1781)).toBe('known');
    expect(statusAt(byId.get('andromeda')!, 1900)).toBe('vague');
    expect(statusAt(byId.get('andromeda')!, 1924)).toBe('known');
    expect(statusAt(byId.get('pluto')!, 1900)).toBe('unknown');
    expect(statusAt(byId.get('oort-cloud')!, 2026)).toBe('vague'); // inferred, never seen
  });
  it('distances are real', () => {
    expect(Math.hypot(...EARTH_POS) / AU).toBeCloseTo(1);
    expect(Math.hypot(...GALACTIC_CENTRE) / LY).toBeCloseTo(26_000, -2);
  });
  it('formats distances in fitting units', () => {
    expect(formatDistance(384_400e3)).toBe('384,400 km');
    expect(formatDistance(30 * AU)).toBe('30 AU');
    expect(formatDistance(4.37 * LY)).toBe('4.4 light-years');
    expect(formatDistance(2.5e6 * LY)).toBe('2.5 million light-years');
  });
  it('names the scale being looked at', () => {
    expect(levelAt(1e8).title).toBe('The Earth and the Moon');
    expect(levelAt(1e12).title).toBe('The Solar System');
    expect(levelAt(1e21).title).toBe('The Milky Way');
    expect(levelAt(1e27).title).toBe('The observable universe');
  });
});

describe('cameraCentre', () => {
  it('follows the Earth, then the Sun, then the galactic centre', () => {
    expect(cameraCentre(1e8)).toEqual(EARTH_POS);
    expect(Math.hypot(...cameraCentre(1e13))).toBeLessThan(1e3);
    const c = cameraCentre(5e21);
    expect(Math.hypot(c[0] - GALACTIC_CENTRE[0], c[1] - GALACTIC_CENTRE[1]) / LY).toBeLessThan(10);
  });
});

describe('cosmology', () => {
  it('is in time order, with sources', () => {
    for (let i = 1; i < COSMOLOGY.length; i++) expect(COSMOLOGY[i].year).toBeGreaterThan(COSMOLOGY[i - 1].year);
    for (const s of COSMOLOGY) expect(s.sources.length).toBeGreaterThan(0);
    expect(cosmologyAt(1600)?.title).toBe('Copernicus');
    expect(cosmologyAt(1924)?.title).toBe('Other galaxies');
  });
});

describe('kelvinToRgb', () => {
  it('gives red dwarfs orange, the Sun near white, hot stars blue-white', async () => {
    const { kelvinToRgb } = await import('./starlight');
    const [r1, , b1] = kelvinToRgb(3000);
    expect(r1).toBe(255);
    expect(b1).toBeLessThan(120);
    const sun = kelvinToRgb(5772);
    expect(Math.min(...sun)).toBeGreaterThan(200);
    const [r2, , b2] = kelvinToRgb(10000);
    expect(b2).toBe(255);
    expect(r2).toBeLessThan(220);
  });
});

describe('the Voyagers', () => {
  it('launch in 1977, fly past the planets and leave at their real speed', async () => {
    const { voyagerAt } = await import('./voyager');
    expect(voyagerAt('voyager-1', 1976)).toBeUndefined();
    const sun: [number, number] = [0, 0];
    const au = (p: [number, number]) => Math.hypot(p[0] - sun[0], p[1] - sun[1]) / AU;
    expect(au(voyagerAt('voyager-2', 1989)!.pos)).toBeGreaterThan(25); // nearly at Neptune
    const v1 = au(voyagerAt('voyager-1', 2025)!.pos);
    expect(v1).toBeGreaterThan(150);
    expect(v1).toBeLessThan(185); // really about 167 AU at the end of 2025
    expect(voyagerAt('voyager-2', 2000)!.trail.length).toBe(6); // Earth, four planets, now
  });
});

import { describe, expect, it } from 'vitest';
import { formatYear } from '../format';
import { EVENTS, eventsNear, periodsAt } from './events';
import { BIG_BANG, FIRST_HUMANS, PRESENT, TimeScale, roundSignificant } from './scale';

describe('TimeScale', () => {
  const scale = new TimeScale(BIG_BANG, 1, 2026, 800);
  it('puts deep time on the left and one step per year after the borders start', () => {
    expect(scale.total).toBe(800 + 2025);
    expect(scale.toYear(0)).toBe(BIG_BANG);
    expect(scale.toYear(800)).toBe(1);
    expect(scale.toYear(scale.total)).toBe(2026);
    expect(scale.toPos(1410)).toBe(800 + 1409);
  });
  it('is logarithmic in deep time and round-trips', () => {
    for (const pos of [1, 100, 400, 700, 799]) {
      const year = scale.toYear(pos);
      expect(year).toBeLessThan(1);
      expect(Math.abs(scale.toPos(year) - pos)).toBeLessThanOrEqual(1);
    }
    // the Cretaceous is near the middle of the deep stretch, not squeezed against the Big Bang
    const dinosaurs = scale.toPos(PRESENT - 66e6);
    expect(dinosaurs).toBeGreaterThan(250);
    expect(dinosaurs).toBeLessThan(550);
  });
  it('rounds deep years so their labels stay readable', () => {
    expect(formatYear(scale.toYear(scale.toPos(PRESENT - 66e6)))).toMatch(/^\d+(\.\d)? million years ago$/);
  });
  it('without deep time it is a plain year slider', () => {
    const plain = new TimeScale(1000, 1000, 2026);
    expect(plain.total).toBe(1026);
    expect(plain.toYear(0)).toBe(1000);
    expect(plain.min).toBe(1000);
  });
  it('a Known-world scale starts with the first people', () => {
    expect(new TimeScale(FIRST_HUMANS, -500, 2026).toYear(0)).toBe(FIRST_HUMANS);
  });
});

describe('formatYear in deep time', () => {
  it('uses years ago before 10,000 BC', () => {
    expect(formatYear(BIG_BANG)).toBe('13.8 billion years ago');
    expect(formatYear(PRESENT - 66e6)).toBe('66 million years ago');
    expect(formatYear(PRESENT - 45_000)).toBe('45,000 years ago');
    expect(formatYear(-9500)).toBe('9500 BC');
  });
  it('roundSignificant', () => {
    expect(roundSignificant(66_012_345)).toBe(66_000_000);
    expect(roundSignificant(1234)).toBe(1230);
  });
});

describe('periodsAt', () => {
  it('names the geologic units of a year, coarsest first', () => {
    expect(periodsAt(PRESENT - 70e6)).toEqual(['Phanerozoic eon', 'Mesozoic era', 'Cretaceous period']);
    expect(periodsAt(-5000)).toEqual(['Phanerozoic eon', 'Cenozoic era', 'Quaternary period', 'Holocene epoch']);
    expect(periodsAt(BIG_BANG + 1e6)).toEqual(['The cosmic dark ages']);
  });
});

describe('eventsNear', () => {
  it('picks the nearest events on a log scale and the latest that has happened', () => {
    const { events, current } = eventsNear(PRESENT - 66e6, 3, 'earth');
    expect(events.map((e) => e.title)).toContain('The asteroid that ended the dinosaurs');
    expect(current?.title).toBe('The asteroid that ended the dinosaurs');
    expect(events).toEqual([...events].sort((a, b) => a.year - b.year));
  });
  it('every event has a source and earth events with a place have valid coordinates', () => {
    for (const e of EVENTS) {
      expect(e.sources.length, e.title).toBeGreaterThan(0);
      if (e.lngLat) {
        expect(Math.abs(e.lngLat[0]), e.title).toBeLessThanOrEqual(180);
        expect(Math.abs(e.lngLat[1]), e.title).toBeLessThanOrEqual(90);
      }
    }
  });
});

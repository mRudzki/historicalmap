import { describe, expect, it } from 'vitest';
import { eraFor } from './era';

describe('eraFor', () => {
  it.each([
    [-66_000_000, 'prehistory'],
    [-3301, 'prehistory'],
    [-3300, 'ancient'],
    [-3000, 'ancient'],
    [-44, 'ancient'],
    [475, 'ancient'],
    [476, 'medieval'],
    [1410, 'medieval'],
    [1499, 'medieval'],
    [1500, 'early-modern'],
    [1788, 'early-modern'],
    [1789, 'industrial'],
    [1913, 'industrial'],
    [1914, 'modern'],
    [1989, 'modern'],
    [1990, 'web-1990'],
    [1995, 'web-1990'],
    [1996, 'web-1996'],
    [2003, 'web-1996'],
    [2004, 'web-2004'],
    [2012, 'web-2004'],
    [2013, 'web-2013'],
    [2019, 'web-2013'],
    [2020, 'modern'],
    [2026, 'modern'],
  ])('%i is %s', (year, id) => {
    expect(eraFor(year).id).toBe(id);
  });
});

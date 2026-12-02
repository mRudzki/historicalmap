import { describe, expect, it } from 'vitest';
import { eraFor } from './era';

describe('eraFor', () => {
  it.each([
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
    [2026, 'modern'],
  ])('%i is %s', (year, id) => {
    expect(eraFor(year).id).toBe(id);
  });
});

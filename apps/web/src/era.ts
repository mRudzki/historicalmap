// The look of the page follows the year shown: fonts, colours and the sea tint of the map.
// The polity fills keep their own colours, so the map stays as readable in every era.

export type EraId = 'ancient' | 'medieval' | 'early-modern' | 'industrial' | 'modern';

export interface Era {
  id: EraId;
  /** First year of the era (inclusive); the first era starts at -Infinity. */
  from: number;
  /** Map background (sea). */
  ocean: string;
  /** Polity border lines. */
  border: string;
}

// Ordered by `from`. Boundaries are the usual textbook ones (fall of the Western Roman Empire,
// c. 1500, the French and Industrial Revolutions, the First World War).
export const ERAS: readonly Era[] = [
  { id: 'ancient', from: -Infinity, ocean: '#b6d0d2', border: '#5a4632' },
  { id: 'medieval', from: 476, ocean: '#aec6c4', border: '#4b3621' },
  { id: 'early-modern', from: 1500, ocean: '#bfd3d6', border: '#4a3f33' },
  { id: 'industrial', from: 1789, ocean: '#b9d2df', border: '#444' },
  { id: 'modern', from: 1914, ocean: '#bcd7e6', border: '#444' },
];

export function eraFor(year: number): Era {
  let found = ERAS[0];
  for (const era of ERAS) if (year >= era.from) found = era;
  return found;
}

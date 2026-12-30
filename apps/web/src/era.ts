// The look of the page follows the year shown: fonts, colours and the sea tint of the map.
// The polity fills keep their own colours, so the map stays as readable in every era.

export type EraId =
  | 'prehistory' | 'ancient' | 'medieval' | 'early-modern' | 'industrial' | 'modern'
  // From 1990 the page dresses like the websites of the time.
  | 'web-1990' | 'web-1996' | 'web-2004' | 'web-2013';

export interface Era {
  id: EraId;
  /** First year of the era (inclusive); the first era starts at -Infinity. */
  from: number;
  /** Map background (sea). */
  ocean: string;
  /** Polity border lines. */
  border: string;
}

// Ordered by `from`. Boundaries are the usual textbook ones (the first writing, fall of the Western Roman Empire,
// c. 1500, the French and Industrial Revolutions, the First World War). From 1990: the early web
// (grey Netscape pages), the Windows 98 / table-layout years, Web 2.0 gloss and flat design;
// from 2020 back to today's look.
export const ERAS: readonly Era[] = [
  // Before writing (about 3300 BC): cave ochre and charcoal.
  { id: 'prehistory', from: -Infinity, ocean: '#a9c1bd', border: '#5a3b24' },
  { id: 'ancient', from: -3300, ocean: '#b6d0d2', border: '#5a4632' },
  { id: 'medieval', from: 476, ocean: '#aec6c4', border: '#4b3621' },
  { id: 'early-modern', from: 1500, ocean: '#bfd3d6', border: '#4a3f33' },
  { id: 'industrial', from: 1789, ocean: '#b9d2df', border: '#444' },
  { id: 'modern', from: 1914, ocean: '#bcd7e6', border: '#444' },
  { id: 'web-1990', from: 1990, ocean: '#bcd7e6', border: '#444' },
  { id: 'web-1996', from: 1996, ocean: '#bcd7e6', border: '#444' },
  { id: 'web-2004', from: 2004, ocean: '#bcd7e6', border: '#444' },
  { id: 'web-2013', from: 2013, ocean: '#bcd7e6', border: '#444' },
  { id: 'modern', from: 2020, ocean: '#bcd7e6', border: '#444' },
];

export function eraFor(year: number): Era {
  let found = ERAS[0];
  for (const era of ERAS) if (year >= era.from) found = era;
  return found;
}

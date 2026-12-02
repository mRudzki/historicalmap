// Regenerates src/known-world/cell-data.ts after a change to src/known-world/regions.ts.
import { writeFileSync } from 'node:fs';
import { cellDataSource, computeCells } from '../src/known-world/cells';

const out = new URL('../src/known-world/cell-data.ts', import.meta.url);
writeFileSync(out, cellDataSource(computeCells()));
console.log(`wrote ${out.pathname}`);

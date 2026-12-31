// The two Voyagers fly through the map from their launch in 1977: past the planets they visited,
// then straight out of the Solar System. The planets sit at fixed places on this map, so the legs
// are straight lines between them, timed by the real flyby dates.

import { AU, byId, EARTH_POS, type SpaceObject } from './objects';

type Waypoint = [year: number, at: [number, number]];

const at = (id: string): [number, number] => byId.get(id)!.pos;

/** Flyby dates (decimal years) and the cruise speed out of the Solar System (AU a year). */
const ROUTES: Record<string, { stops: Waypoint[]; speed: number }> = {
  'voyager-1': {
    stops: [[1977.68, EARTH_POS], [1979.18, at('jupiter')], [1980.87, at('saturn')]],
    speed: 3.57,
  },
  'voyager-2': {
    stops: [
      [1977.64, EARTH_POS], [1979.52, at('jupiter')], [1981.65, at('saturn')], [1986.07, at('uranus')], [1989.65, at('neptune')],
    ],
    speed: 3.3,
  },
};

export const PROBES = Object.keys(ROUTES);

/** Where a Voyager is at the end of `year`, and the path it has flown so far (undefined: not launched yet). */
export function voyagerAt(id: string, year: number): { pos: [number, number]; trail: [number, number][] } | undefined {
  const route = ROUTES[id];
  const t = year + 0.9;
  const { stops, speed } = route;
  if (t < stops[0][0]) return undefined;
  const trail: [number, number][] = [stops[0][1]];
  for (let i = 1; i < stops.length; i++) {
    const [t0, a] = stops[i - 1];
    const [t1, b] = stops[i];
    if (t < t1) {
      const f = (t - t0) / (t1 - t0);
      const pos: [number, number] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      trail.push(pos);
      return { pos, trail };
    }
    trail.push(b);
  }
  // Past the last planet: straight on, in the direction of the last leg.
  const [tl, last] = stops[stops.length - 1];
  const prev = stops[stops.length - 2][1];
  const d = Math.hypot(last[0] - prev[0], last[1] - prev[1]);
  const k = ((t - tl) * speed * AU) / d;
  const pos: [number, number] = [last[0] + (last[0] - prev[0]) * k, last[1] + (last[1] - prev[1]) * k];
  trail.push(pos);
  return { pos, trail };
}

/** Moves the probes to where they are in `year`. */
export function placeProbes(year: number): void {
  for (const id of PROBES) {
    const now = voyagerAt(id, year);
    if (now) (byId.get(id) as SpaceObject).pos = now.pos;
  }
}

/** A tiny Voyager: the big dish, the magnetometer boom and the nuclear power boom, turned to face home. */
export function drawProbe(ctx: CanvasRenderingContext2D, x: number, y: number, towards: [number, number], a: number): void {
  const angle = Math.atan2(towards[1] - y, towards[0] - x);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = a;
  ctx.strokeStyle = '#d9dde6';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-2, 0); ctx.lineTo(-9, -8); // magnetometer boom
  ctx.moveTo(-2, 1); ctx.lineTo(-8, 6); // RTG boom
  ctx.stroke();
  ctx.fillStyle = '#9a8f7a';
  ctx.fillRect(-9.5, 5, 3, 3); // the generators
  ctx.fillStyle = '#c9a648';
  ctx.fillRect(-4, -2, 3, 4); // the bus, with the golden record
  ctx.fillStyle = '#f2f4f8';
  ctx.beginPath();
  ctx.ellipse(1, 0, 2, 5.5, 0, 0, Math.PI * 2); // the dish, facing the Earth
  ctx.fill();
  ctx.restore();
}

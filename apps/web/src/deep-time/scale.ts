// The year slider: a logarithmic stretch of "deep time" (from the Big Bang, or from the first
// people) on the left, then one step per year over the period the map has borders for.
// Slider positions are integers; years in deep time are rounded to three significant figures of
// "years ago" so the labels stay readable (66.0 million, 12,000).

/** "Years ago" are counted from this year (close enough to "before present" at these scales). */
export const PRESENT = 2000;
/** The Big Bang, as a year: 13.787 billion years ago (Planck 2018). */
export const BIG_BANG = PRESENT - 13_787_000_000;
/** The earliest known Homo sapiens (Jebel Irhoud, about 300,000 years ago). */
export const FIRST_HUMANS = PRESENT - 300_000;

export function roundSignificant(n: number, digits = 3): number {
  if (n === 0) return 0;
  const p = 10 ** (Math.floor(Math.log10(Math.abs(n))) - digits + 1);
  return Math.round(n / p) * p;
}

export class TimeScale {
  /** Number of slider steps given to deep time. */
  readonly deepSteps: number;
  readonly total: number;

  constructor(
    /** Oldest year (start of deep time). */
    readonly deepFrom: number,
    /** First year shown one step per year. */
    readonly histFrom: number,
    /** Last year (today). */
    readonly histTo: number,
    deepSteps = 800,
  ) {
    this.deepSteps = deepFrom < histFrom ? deepSteps : 0;
    this.total = this.deepSteps + (histTo - histFrom);
  }

  get min(): number {
    return this.deepSteps ? this.deepFrom : this.histFrom;
  }

  private get agoOldest(): number { return PRESENT - this.deepFrom; }
  private get agoNewest(): number { return PRESENT - this.histFrom; }

  toYear(pos: number): number {
    const p = Math.min(this.total, Math.max(0, Math.round(pos)));
    if (p >= this.deepSteps) return this.histFrom + (p - this.deepSteps);
    const t = p / this.deepSteps;
    const ago = Math.exp(Math.log(this.agoOldest) + t * (Math.log(this.agoNewest) - Math.log(this.agoOldest)));
    const year = PRESENT - roundSignificant(ago);
    return Math.min(this.histFrom - 1, Math.max(this.deepFrom, year));
  }

  toPos(year: number): number {
    if (year >= this.histFrom || !this.deepSteps) {
      return this.deepSteps + Math.min(this.histTo, Math.max(this.histFrom, year)) - this.histFrom;
    }
    if (year <= this.deepFrom) return 0;
    const ago = PRESENT - year;
    const t = (Math.log(this.agoOldest) - Math.log(ago)) / (Math.log(this.agoOldest) - Math.log(this.agoNewest));
    return Math.min(this.deepSteps - 1, Math.max(0, Math.round(t * this.deepSteps)));
  }
}

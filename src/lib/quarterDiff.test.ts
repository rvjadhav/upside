import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { QuarterSnapshot } from '../types/upside';
import { computePortfolioMetrics, computeQuarterDiff } from './quarterDiff';

function loadQuarter(filename: string): QuarterSnapshot {
  const raw = readFileSync(resolve(process.cwd(), 'public/data/quarters', filename), 'utf-8');
  return JSON.parse(raw) as QuarterSnapshot;
}

describe('Quarterly Snapshot Integrity & Diff Engine', () => {
  const q4 = loadQuarter('2026-Q4.json');
  const q3 = loadQuarter('2026-Q3.json');

  it('maintains exactly 10 ranked picks with weights summing to 100%', () => {
    for (const snap of [q4, q3]) {
      expect(snap.picks).toHaveLength(10);
      const totalWeight = snap.picks.reduce((acc, p) => acc + p.weightPct, 0);
      expect(totalWeight).toBe(100);
      const ranks = snap.picks.map((p) => p.rank);
      expect(ranks).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
  });

  it('computes accurate Q3 -> Q4 rank movers, new entries, exits, and turnover', () => {
    const diff = computeQuarterDiff(q4, q3);
    expect(diff.hasComparison).toBe(true);
    expect(diff.newEntriesCount).toBe(1);
    expect(diff.exitsCount).toBe(1);
    expect(diff.rankMoversCount).toBe(3); // MRVL up, SNPS down, IOT down
    expect(diff.weightTurnoverPct).toBe(10); // +1 AVGO, +1 MRVL, +7 ALAB, +1 RKLB = 10% one-way

    const mrvl = diff.deltas.find((d) => d.ticker === 'MRVL');
    expect(mrvl?.changeKind).toBe('UP');
    expect(mrvl?.rankDelta).toBe(1);
    expect(mrvl?.convictionDelta).toBe(5);

    const alab = diff.deltas.find((d) => d.ticker === 'ALAB');
    expect(alab?.changeKind).toBe('NEW');
    expect(alab?.weightDeltaPct).toBe(7);
  });

  it('computes realistic weighted portfolio upside across Bear/Base/Bull cases', () => {
    const bear = computePortfolioMetrics(q4.picks, 'bear');
    const base = computePortfolioMetrics(q4.picks, 'base');
    const bull = computePortfolioMetrics(q4.picks, 'bull');

    expect(base.totalWeightPct).toBe(100);
    expect(bear.weightedUpsidePct).toBeLessThan(base.weightedUpsidePct);
    expect(base.weightedUpsidePct).toBeLessThan(bull.weightedUpsidePct);
    expect(base.weightedUpsidePct).toBeGreaterThan(100);
  });
});

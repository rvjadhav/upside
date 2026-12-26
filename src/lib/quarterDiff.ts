import type {
  QuarterDiffReport,
  QuarterSnapshot,
  RankChangeKind,
  StockPick,
  StockQuarterDelta,
} from '../types/upside';

export type UpsideScenario = 'bear' | 'base' | 'bull';

export function getTargetForScenario(pick: StockPick, scenario: UpsideScenario): number {
  if (scenario === 'bear') return pick.targets.bearTarget;
  if (scenario === 'bull') return pick.targets.bullTarget;
  return pick.targets.baseTarget;
}

export function computeUpsidePct(currentPrice: number, targetPrice: number): number {
  if (currentPrice <= 0) return 0;
  return ((targetPrice - currentPrice) / currentPrice) * 100;
}

export function computeImpliedCagrPct(
  currentPrice: number,
  targetPrice: number,
  horizonYears: number,
): number {
  if (currentPrice <= 0 || targetPrice <= 0 || horizonYears <= 0) return 0;
  return (Math.pow(targetPrice / currentPrice, 1 / horizonYears) - 1) * 100;
}

export interface PortfolioMetrics {
  totalWeightPct: number;
  weightedUpsidePct: number;
  weightedImpliedCagrPct: number;
  weightedRevGrowthPct: number;
  weightedExpectedRevCagrPct: number;
  weightedFcfMarginPct: number;
  weightedConviction: number;
  totalElite50Signals: number;
}

export function computePortfolioMetrics(
  picks: StockPick[],
  scenario: UpsideScenario = 'base',
): PortfolioMetrics {
  const totalWeightPct = picks.reduce((sum, p) => sum + p.weightPct, 0);
  const norm = totalWeightPct > 0 ? totalWeightPct : 100;

  let weightedUpsidePct = 0;
  let weightedImpliedCagrPct = 0;
  let weightedRevGrowthPct = 0;
  let weightedExpectedRevCagrPct = 0;
  let weightedFcfMarginPct = 0;
  let weightedConviction = 0;
  let totalElite50Signals = 0;

  for (const p of picks) {
    const w = p.weightPct / norm;
    const target = getTargetForScenario(p, scenario);
    weightedUpsidePct += w * computeUpsidePct(p.currentPrice, target);
    weightedImpliedCagrPct += w * computeImpliedCagrPct(p.currentPrice, target, p.targets.horizonYears);
    weightedRevGrowthPct += w * p.growth.ttmRevGrowthPct;
    weightedExpectedRevCagrPct += w * p.growth.expectedRevCagrPct;
    weightedFcfMarginPct += w * p.growth.fcfMarginPct;
    weightedConviction += w * p.convictionScore;
    totalElite50Signals += p.paperTrail.elite50Holders;
  }

  return {
    totalWeightPct,
    weightedUpsidePct,
    weightedImpliedCagrPct,
    weightedRevGrowthPct,
    weightedExpectedRevCagrPct,
    weightedFcfMarginPct,
    weightedConviction,
    totalElite50Signals,
  };
}

export function computeQuarterDiff(
  current: QuarterSnapshot,
  prior: QuarterSnapshot | null,
): QuarterDiffReport {
  if (!prior) {
    return {
      currentQuarterId: current.quarterId,
      priorQuarterId: null,
      hasComparison: false,
      rankMoversCount: 0,
      newEntriesCount: 0,
      exitsCount: current.exits.length,
      weightTurnoverPct: 0,
      deltas: current.picks.map((pick) => ({
        ticker: pick.ticker,
        name: pick.name,
        currentRank: pick.rank,
        priorRank: null,
        rankDelta: null,
        changeKind: 'UNCHANGED',
        currentWeightPct: pick.weightPct,
        priorWeightPct: pick.weightPct,
        weightDeltaPct: 0,
        currentConviction: pick.convictionScore,
        priorConviction: null,
        convictionDelta: null,
        currentBaseTarget: pick.targets.baseTarget,
        priorBaseTarget: null,
        targetDeltaPct: null,
        verdict: pick.earningsAudit.verdict,
        whyChanged: pick.quarterChangeNote,
      })),
      exits: current.exits,
    };
  }

  const priorByTicker = new Map(prior.picks.map((p) => [p.ticker, p]));
  const deltas: StockQuarterDelta[] = [];
  let rankMoversCount = 0;
  let newEntriesCount = 0;
  let absWeightDiffSum = 0;

  for (const pick of current.picks) {
    const prev = priorByTicker.get(pick.ticker);
    let changeKind: RankChangeKind = 'UNCHANGED';
    let rankDelta: number | null = null;

    if (!prev) {
      changeKind = 'NEW';
      newEntriesCount += 1;
    } else {
      rankDelta = prev.rank - pick.rank; // positive = moved up in rank (e.g. 7 -> 6 = +1)
      if (rankDelta > 0) {
        changeKind = 'UP';
        rankMoversCount += 1;
      } else if (rankDelta < 0) {
        changeKind = 'DOWN';
        rankMoversCount += 1;
      }
    }

    const priorWeightPct = prev ? prev.weightPct : 0;
    const weightDeltaPct = Number((pick.weightPct - priorWeightPct).toFixed(1));
    absWeightDiffSum += Math.abs(weightDeltaPct);

    const priorConviction = prev ? prev.convictionScore : null;
    const convictionDelta = priorConviction !== null ? pick.convictionScore - priorConviction : null;

    const priorBaseTarget = prev ? prev.targets.baseTarget : null;
    const targetDeltaPct =
      priorBaseTarget && priorBaseTarget > 0
        ? Number((((pick.targets.baseTarget - priorBaseTarget) / priorBaseTarget) * 100).toFixed(1))
        : null;

    deltas.push({
      ticker: pick.ticker,
      name: pick.name,
      currentRank: pick.rank,
      priorRank: prev ? prev.rank : null,
      rankDelta,
      changeKind,
      currentWeightPct: pick.weightPct,
      priorWeightPct,
      weightDeltaPct,
      currentConviction: pick.convictionScore,
      priorConviction,
      convictionDelta,
      currentBaseTarget: pick.targets.baseTarget,
      priorBaseTarget,
      targetDeltaPct,
      verdict: pick.earningsAudit.verdict,
      whyChanged: pick.quarterChangeNote,
    });
  }

  // Account for exited stocks in turnover calculation
  const currentTickers = new Set(current.picks.map((p) => p.ticker));
  for (const prev of prior.picks) {
    if (!currentTickers.has(prev.ticker)) {
      absWeightDiffSum += prev.weightPct;
    }
  }

  // One-way turnover is half the sum of absolute weight deltas
  const weightTurnoverPct = Number((absWeightDiffSum / 2).toFixed(1));

  return {
    currentQuarterId: current.quarterId,
    priorQuarterId: prior.quarterId,
    hasComparison: true,
    rankMoversCount,
    newEntriesCount,
    exitsCount: current.exits.length,
    weightTurnoverPct,
    deltas,
    exits: current.exits,
  };
}

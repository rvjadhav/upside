import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  LayoutGrid,
  Minus,
  Sparkles,
  Table2,
} from 'lucide-react';
import {
  ALL_PILLARS,
  PILLAR_COLORS,
  formatCurrency,
  formatFlowMillions,
  formatMarketCap,
  formatSignedPct,
} from '../lib/formatters';
import {
  type UpsideScenario,
  computeImpliedCagrPct,
  computeUpsidePct,
  getTargetForScenario,
} from '../lib/quarterDiff';
import type {
  QuarterDiffReport,
  SecularPillar,
  StockPick,
  StockQuarterDelta,
} from '../types/upside';

type SortKey = 'rank' | 'upside' | 'weight' | 'growth' | 'conviction';
type ViewMode = 'table' | 'cards';

interface StockTableAndCardsProps {
  picks: StockPick[];
  diff: QuarterDiffReport;
  scenario: UpsideScenario;
  hoveredTicker: string | null;
  onHoverTicker: (ticker: string | null) => void;
  onSelectPick: (pick: StockPick) => void;
}

function RankDeltaBadge({ delta }: { delta: StockQuarterDelta | undefined }) {
  if (!delta) return null;
  if (delta.changeKind === 'NEW') {
    return (
      <span className="delta-badge new" title={delta.whyChanged}>
        <Sparkles size={10} /> NEW
      </span>
    );
  }
  if (delta.changeKind === 'UP' && delta.rankDelta) {
    return (
      <span className="delta-badge up" title={delta.whyChanged}>
        <ArrowUpRight size={11} /> +{delta.rankDelta}
      </span>
    );
  }
  if (delta.changeKind === 'DOWN' && delta.rankDelta) {
    return (
      <span className="delta-badge down" title={delta.whyChanged}>
        <ArrowDownRight size={11} /> {delta.rankDelta}
      </span>
    );
  }
  return (
    <span className="delta-badge flat" title={delta.whyChanged}>
      <Minus size={10} /> HOLD
    </span>
  );
}

export function StockTableAndCards({
  picks,
  diff,
  scenario,
  hoveredTicker,
  onHoverTicker,
  onSelectPick,
}: StockTableAndCardsProps) {
  const [selectedPillar, setSelectedPillar] = useState<'ALL' | SecularPillar>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  const deltaByTicker = useMemo(
    () => new Map(diff.deltas.map((d) => [d.ticker, d])),
    [diff],
  );

  const visiblePicks = useMemo(() => {
    const filtered =
      selectedPillar === 'ALL'
        ? picks
        : picks.filter((p) => p.pillar === selectedPillar);

    return [...filtered].sort((a, b) => {
      if (sortBy === 'rank') return a.rank - b.rank;
      if (sortBy === 'weight') return b.weightPct - a.weightPct || a.rank - b.rank;
      if (sortBy === 'growth') return b.growth.expectedRevCagrPct - a.growth.expectedRevCagrPct;
      if (sortBy === 'conviction') return b.convictionScore - a.convictionScore;
      const upA = computeUpsidePct(a.currentPrice, getTargetForScenario(a, scenario));
      const upB = computeUpsidePct(b.currentPrice, getTargetForScenario(b, scenario));
      return upB - upA;
    });
  }, [picks, selectedPillar, sortBy, scenario]);

  const maxUpside = useMemo(
    () =>
      Math.max(
        180,
        ...picks.map((p) => computeUpsidePct(p.currentPrice, getTargetForScenario(p, scenario))),
      ),
    [picks, scenario],
  );

  return (
    <section aria-label="Top 10 High-Conviction Tech Stocks">
      <div className="section-header">
        <div>
          <h2 className="section-title">The Top 10 Conviction Ledger</h2>
          <p className="section-sub">
            Ranked by 3–5 year risk-adjusted upside, moat durability, leadership execution, and post-earnings conviction. Click any company for its full dossier.
          </p>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-pills" role="group" aria-label="Filter by secular pillar">
          <button
            type="button"
            className="filter-pill"
            aria-pressed={selectedPillar === 'ALL'}
            onClick={() => setSelectedPillar('ALL')}
          >
            All 10 Pillars
          </button>
          {ALL_PILLARS.map((pillar) => (
            <button
              key={pillar}
              type="button"
              className="filter-pill"
              aria-pressed={selectedPillar === pillar}
              onClick={() => setSelectedPillar(pillar)}
            >
              {pillar}
            </button>
          ))}
        </div>

        <div className="toolbar-right">
          <select
            id="sort-picks-select"
            aria-label="Sort stocks"
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Conviction Rank</option>
            <option value="upside">Sort: 3–5Y Upside %</option>
            <option value="weight">Sort: Portfolio Weight</option>
            <option value="growth">Sort: 3–5Y Rev CAGR</option>
            <option value="conviction">Sort: Conviction Score</option>
          </select>

          <div className="view-toggle" role="group" aria-label="Switch table or card view">
            <button
              type="button"
              className="view-toggle-btn"
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
            >
              <Table2 size={14} /> Matrix
            </button>
            <button
              type="button"
              className="view-toggle-btn"
              aria-pressed={viewMode === 'cards'}
              onClick={() => setViewMode('cards')}
            >
              <LayoutGrid size={14} /> Cards
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th style={{ width: 88 }}>Rank</th>
                <th>Company &amp; High-Conviction Thesis</th>
                <th className="num">Price &amp; Cap</th>
                <th className="num">Valuation</th>
                <th className="num">Expected Growth</th>
                <th className="num">3–5Y Upside ({scenario})</th>
                <th className="num">Weight</th>
                <th className="num">Conviction &amp; 13F</th>
              </tr>
            </thead>
            <tbody>
              {visiblePicks.map((pick) => {
                const target = getTargetForScenario(pick, scenario);
                const upside = computeUpsidePct(pick.currentPrice, target);
                const cagr = computeImpliedCagrPct(
                  pick.currentPrice,
                  target,
                  pick.targets.horizonYears,
                );
                const delta = deltaByTicker.get(pick.ticker);
                const barWidth = Math.max(8, Math.min(100, (upside / maxUpside) * 100));

                return (
                  <tr
                    key={pick.ticker}
                    className={hoveredTicker === pick.ticker ? 'highlighted' : undefined}
                    onMouseEnter={() => onHoverTicker(pick.ticker)}
                    onMouseLeave={() => onHoverTicker(null)}
                    onClick={() => onSelectPick(pick)}
                  >
                    <td>
                      <div className="rank-cell">
                        <span className="rank-num">#{pick.rank}</span>
                        {diff.hasComparison && <RankDeltaBadge delta={delta} />}
                      </div>
                    </td>

                    <td className="company-cell">
                      <div className="company-top">
                        <span className="ticker-tag">{pick.ticker}</span>
                        <span className="company-name">{pick.name}</span>
                        <span className="tier-chip">{pick.tier}</span>
                      </div>
                      <p className="company-oneliner">{pick.oneLiner}</p>
                      <div className="pillar-dot-line">
                        <span
                          className="legend-dot"
                          style={{ background: PILLAR_COLORS[pick.pillar] }}
                        />
                        <span>{pick.pillar}</span>
                        <span>·</span>
                        <span>{pick.earningsAudit.quarterReported} Audited</span>
                      </div>
                    </td>

                    <td className="num">
                      <div className="metric-main">{formatCurrency(pick.currentPrice)}</div>
                      <div className="metric-sub">{formatMarketCap(pick.marketCapB)}</div>
                      <div className="metric-sub">
                        {formatSignedPct(pick.valuation.pctFrom52wHigh, 0)} vs 52W H
                      </div>
                    </td>

                    <td className="num">
                      <div className="metric-main">
                        {pick.valuation.forwardPE ? `${pick.valuation.forwardPE.toFixed(1)}x Fwd P/E` : 'Pre-Profit'}
                      </div>
                      <div className="metric-sub">{pick.valuation.priceToSales.toFixed(2)}x P/S</div>
                      <div className="metric-sub">
                        {pick.valuation.priceToFcf ? `${pick.valuation.priceToFcf.toFixed(1)}x P/FCF` : `R40: ${pick.valuation.ruleOf40.toFixed(0)}`}
                      </div>
                    </td>

                    <td className="num">
                      <div className="metric-main">
                        {pick.growth.expectedRevCagrPct.toFixed(1)}% Rev CAGR
                      </div>
                      <div className="metric-sub">
                        {pick.growth.expectedEpsCagrPct.toFixed(0)}% EPS/FCF CAGR
                      </div>
                      <div className="metric-sub">
                        TTM +{pick.growth.ttmRevGrowthPct.toFixed(1)}% · FCF {pick.growth.fcfMarginPct.toFixed(0)}%
                      </div>
                    </td>

                    <td className="num">
                      <div className="metric-main emerald">
                        {formatSignedPct(upside, 0)} ({formatCurrency(target, 0)})
                      </div>
                      <div className="metric-sub">{cagr.toFixed(1)}% Implied 4Y CAGR</div>
                      <div className="upside-bar-wrap" aria-hidden="true">
                        <div className="upside-track">
                          <div className="upside-fill" style={{ width: `${barWidth}%` }} />
                        </div>
                      </div>
                    </td>

                    <td className="num">
                      <div className="metric-main">{pick.weightPct}%</div>
                      {diff.hasComparison && delta && delta.weightDeltaPct !== 0 ? (
                        <div
                          className="metric-sub"
                          style={{
                            color:
                              delta.weightDeltaPct > 0
                                ? 'var(--accent-emerald)'
                                : 'var(--accent-crimson)',
                          }}
                        >
                          {delta.weightDeltaPct > 0 ? '+' : ''}
                          {delta.weightDeltaPct}% QoQ
                        </div>
                      ) : (
                        <div className="metric-sub">Target Wt</div>
                      )}
                      <div className="weight-bar-track" aria-hidden="true">
                        <div
                          className="weight-bar-fill"
                          style={{ width: `${(pick.weightPct / 15) * 100}%` }}
                        />
                      </div>
                    </td>

                    <td className="num">
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, alignItems: 'center' }}>
                        <span className="conviction-pill">{pick.convictionScore}</span>
                        <ChevronRight size={15} color="var(--ink-tertiary)" />
                      </div>
                      <div className="metric-sub">
                        {pick.paperTrail.elite50Holders} Elite-50 13F
                      </div>
                      <div className="metric-sub">
                        {formatFlowMillions(pick.paperTrail.netEstFlowM)} Flow
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="cards-grid">
          {visiblePicks.map((pick) => {
            const target = getTargetForScenario(pick, scenario);
            const upside = computeUpsidePct(pick.currentPrice, target);
            const cagr = computeImpliedCagrPct(
              pick.currentPrice,
              target,
              pick.targets.horizonYears,
            );
            const delta = deltaByTicker.get(pick.ticker);

            return (
              <article
                key={pick.ticker}
                className="thesis-card"
                onClick={() => onSelectPick(pick)}
                onMouseEnter={() => onHoverTicker(pick.ticker)}
                onMouseLeave={() => onHoverTicker(null)}
              >
                <div className="thesis-card-head">
                  <div>
                    <div className="company-top">
                      <span className="rank-num" style={{ fontSize: '1.2rem' }}>
                        #{pick.rank}
                      </span>
                      <span className="ticker-tag">{pick.ticker}</span>
                      <span className="company-name">{pick.name}</span>
                      {diff.hasComparison && <RankDeltaBadge delta={delta} />}
                    </div>
                    <div className="pillar-dot-line">
                      <span
                        className="legend-dot"
                        style={{ background: PILLAR_COLORS[pick.pillar] }}
                      />
                      <span>{pick.pillar}</span>
                      <span>·</span>
                      <span>{pick.tier}</span>
                    </div>
                  </div>
                  <span className="conviction-pill">{pick.convictionScore}</span>
                </div>

                <div className="card-metrics-row">
                  <div>
                    <div className="card-stat-label">Price / Cap</div>
                    <div className="card-stat-val">{formatCurrency(pick.currentPrice)}</div>
                    <div className="metric-sub">{formatMarketCap(pick.marketCapB)}</div>
                  </div>
                  <div>
                    <div className="card-stat-label">3–5Y Upside</div>
                    <div className="card-stat-val" style={{ color: 'var(--accent-emerald)' }}>
                      {formatSignedPct(upside, 0)}
                    </div>
                    <div className="metric-sub">
                      {formatCurrency(target, 0)} ({cagr.toFixed(0)}% CAGR)
                    </div>
                  </div>
                  <div>
                    <div className="card-stat-label">Valuation</div>
                    <div className="card-stat-val">
                      {pick.valuation.forwardPE ? `${pick.valuation.forwardPE.toFixed(1)}x PE` : `${pick.valuation.priceToSales.toFixed(1)}x P/S`}
                    </div>
                    <div className="metric-sub">{pick.growth.expectedRevCagrPct.toFixed(0)}% Rev CAGR</div>
                  </div>
                  <div>
                    <div className="card-stat-label">Weight</div>
                    <div className="card-stat-val">{pick.weightPct}%</div>
                    <div className="metric-sub">{pick.paperTrail.elite50Holders} Elite-50</div>
                  </div>
                </div>

                <p className="card-thesis-body">{pick.whyItDeservesSpot}</p>

                <div className="card-footer-row">
                  <span
                    className={`verdict-pill ${pick.earningsAudit.verdict.toLowerCase()}`}
                  >
                    {pick.earningsAudit.quarterReported}: {pick.earningsAudit.verdict}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600, color: 'var(--ink-primary)' }}>
                    Full Dossier <ChevronRight size={14} />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

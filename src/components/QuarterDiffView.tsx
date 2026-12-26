import { ArrowDownRight, ArrowRight, ArrowUpRight, LogOut, Minus, Sparkles } from 'lucide-react';
import { PILLAR_COLORS, formatCurrency, formatMarketCap } from '../lib/formatters';
import type { QuarterDiffReport, QuarterSnapshot, StockPick } from '../types/upside';

interface QuarterDiffViewProps {
  current: QuarterSnapshot;
  diff: QuarterDiffReport;
  onSelectPick: (pick: StockPick) => void;
}

export function QuarterDiffView({ current, diff, onSelectPick }: QuarterDiffViewProps) {
  const pickByTicker = new Map(current.picks.map((p) => [p.ticker, p]));

  return (
    <section aria-label="Quarterly Ranking Changes and Watchlist">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            {diff.hasComparison
              ? `Quarter-over-Quarter Conviction Diff (${diff.priorQuarterId} → ${diff.currentQuarterId})`
              : `${current.label} Baseline Ledger`}
          </h2>
          <p className="section-sub">
            {current.earningsWindowSummary}
          </p>
        </div>
      </div>

      {/* Diff Executive Strip */}
      <div className="diff-summary-grid">
        <div className="kpi-card">
          <div className="kpi-label">Rank Movers</div>
          <div className="kpi-value">{diff.rankMoversCount}</div>
          <div className="kpi-sub">Positions re-ordered post-earnings</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">New Entries</div>
          <div className="kpi-value positive">{diff.newEntriesCount}</div>
          <div className="kpi-sub">Promoted from Watchlist bench</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Exits / Rotations</div>
          <div className="kpi-value" style={{ color: diff.exitsCount > 0 ? 'var(--accent-crimson)' : undefined }}>
            {diff.exitsCount}
          </div>
          <div className="kpi-sub">Removed on valuation or thesis check</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">One-Way Turnover</div>
          <div className="kpi-value">{diff.weightTurnoverPct.toFixed(1)}%</div>
          <div className="kpi-sub">Low-churn high-conviction discipline</div>
        </div>
      </div>

      {/* Exits / Rotations */}
      {diff.exits.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <h3 className="font-serif" style={{ fontSize: '1.25rem', marginBottom: 12, fontWeight: 500 }}>
            Exited / Rotated Positions
          </h3>
          {diff.exits.map((ex) => (
            <div key={ex.ticker} className="exit-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="delta-badge down">
                    <LogOut size={11} /> EXITED #{ex.priorRank}
                  </span>
                  <span className="ticker-tag">{ex.ticker}</span>
                  <span className="company-name">{ex.name}</span>
                  <span className="tier-chip">Moved to {ex.destination}</span>
                </div>
                <span className="font-mono" style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  Prior Wt: {ex.priorWeightPct}% → 0% · Exit Px: {formatCurrency(ex.exitPrice)}
                </span>
              </div>
              <p className="drawer-prose" style={{ marginTop: 10, fontSize: '0.87rem' }}>
                <strong style={{ color: 'var(--ink-primary)' }}>Why Exited:</strong> {ex.exitReason}
              </p>
              <p style={{ marginTop: 6, fontSize: '0.82rem', color: 'var(--ink-tertiary)' }}>
                <strong>Earnings Catalyst:</strong> {ex.earningsCatalyst}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Full 10-Position Rank Flow Ledger */}
      <h3 className="font-serif" style={{ fontSize: '1.25rem', marginBottom: 12, fontWeight: 500 }}>
        Position-by-Position Rank &amp; Conviction Audit
      </h3>

      <div className="diff-flow-list">
        {diff.deltas.map((d) => {
          const pick = pickByTicker.get(d.ticker);
          const rowClass =
            d.changeKind === 'NEW'
              ? 'diff-row-card new-entry'
              : d.changeKind === 'UP' || d.changeKind === 'DOWN'
                ? 'diff-row-card moved'
                : 'diff-row-card';

          return (
            <div
              key={d.ticker}
              className={rowClass}
              onClick={() => pick && onSelectPick(pick)}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {d.priorRank !== null ? (
                    <span className="font-mono" style={{ fontSize: '0.9rem', color: 'var(--ink-tertiary)' }}>
                      #{d.priorRank} <ArrowRight size={12} style={{ verticalAlign: 'middle' }} />{' '}
                      <strong style={{ color: 'var(--ink-primary)', fontSize: '1.05rem' }}>
                        #{d.currentRank}
                      </strong>
                    </span>
                  ) : (
                    <span className="font-mono" style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                      NEW #{d.currentRank}
                    </span>
                  )}
                </div>

                <div style={{ marginTop: 6, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  {d.changeKind === 'NEW' && (
                    <span className="delta-badge new">
                      <Sparkles size={10} /> NEW ENTRY
                    </span>
                  )}
                  {d.changeKind === 'UP' && d.rankDelta && (
                    <span className="delta-badge up">
                      <ArrowUpRight size={11} /> UP +{d.rankDelta}
                    </span>
                  )}
                  {d.changeKind === 'DOWN' && d.rankDelta && (
                    <span className="delta-badge down">
                      <ArrowDownRight size={11} /> DOWN {d.rankDelta}
                    </span>
                  )}
                  {d.changeKind === 'UNCHANGED' && (
                    <span className="delta-badge flat">
                      <Minus size={10} /> HELD
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="ticker-tag">{d.ticker}</span>
                  <span className="company-name">{d.name}</span>
                  <span className={`verdict-pill ${d.verdict.toLowerCase()}`}>{d.verdict}</span>
                </div>
                <p style={{ marginTop: 6, fontSize: '0.86rem', color: 'var(--ink-secondary)', lineHeight: 1.52 }}>
                  {d.whyChanged}
                </p>
              </div>

              <div className="font-mono" style={{ fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: 5, textAlign: 'right' }}>
                <div>
                  <span style={{ color: 'var(--ink-tertiary)' }}>Weight: </span>
                  <strong>{d.currentWeightPct}%</strong>
                  {diff.hasComparison && d.weightDeltaPct !== 0 && (
                    <span
                      style={{
                        marginLeft: 6,
                        color: d.weightDeltaPct > 0 ? 'var(--accent-emerald)' : 'var(--accent-crimson)',
                        fontWeight: 700,
                      }}
                    >
                      ({d.weightDeltaPct > 0 ? '+' : ''}
                      {d.weightDeltaPct}%)
                    </span>
                  )}
                </div>
                <div>
                  <span style={{ color: 'var(--ink-tertiary)' }}>Conviction: </span>
                  <strong>{d.currentConviction}</strong>
                  {diff.hasComparison && d.convictionDelta !== null && d.convictionDelta !== 0 && (
                    <span
                      style={{
                        marginLeft: 6,
                        color: d.convictionDelta > 0 ? 'var(--accent-emerald)' : 'var(--accent-crimson)',
                        fontWeight: 700,
                      }}
                    >
                      ({d.convictionDelta > 0 ? '+' : ''}
                      {d.convictionDelta})
                    </span>
                  )}
                </div>
                <div>
                  <span style={{ color: 'var(--ink-tertiary)' }}>Base Target: </span>
                  <strong>{formatCurrency(d.currentBaseTarget, 0)}</strong>
                  {diff.hasComparison && d.targetDeltaPct !== null && d.targetDeltaPct !== 0 && (
                    <span
                      style={{
                        marginLeft: 6,
                        color: d.targetDeltaPct > 0 ? 'var(--accent-emerald)' : 'var(--accent-crimson)',
                      }}
                    >
                      ({d.targetDeltaPct > 0 ? '+' : ''}
                      {d.targetDeltaPct}%)
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* On-Deck Watchlist */}
      <div className="section-header" style={{ marginTop: 34 }}>
        <div>
          <h3 className="section-title" style={{ fontSize: '1.35rem' }}>
            On-Deck Watchlist (Ranks #11–#{10 + current.watchlist.length})
          </h3>
          <p className="section-sub">
            High-conviction contenders audited every quarter alongside the Top 10—each with an explicit promotion trigger.
          </p>
        </div>
      </div>

      <div className="watchlist-grid">
        {current.watchlist.map((w) => (
          <div key={w.ticker} className="watchlist-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="font-mono" style={{ color: 'var(--ink-tertiary)', fontWeight: 700 }}>
                  #{w.rank}
                </span>
                <span className="ticker-tag">{w.ticker}</span>
                <span className="company-name" style={{ fontSize: '0.84rem' }}>
                  {w.name}
                </span>
              </div>
              <span className="conviction-pill" style={{ background: 'var(--bg-surface-alt)', color: 'var(--ink-primary)' }}>
                {w.convictionScore}
              </span>
            </div>

            <div className="pillar-dot-line" style={{ marginTop: 0 }}>
              <span className="legend-dot" style={{ background: PILLAR_COLORS[w.pillar] }} />
              <span>{w.pillar}</span>
              <span>·</span>
              <span className="font-mono">
                {formatCurrency(w.currentPrice)} ({formatMarketCap(w.marketCapB)})
              </span>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
              {w.whyOnBench}
            </p>

            <div
              style={{
                marginTop: 'auto',
                padding: '9px 11px',
                borderRadius: 8,
                background: 'var(--bg-surface-alt)',
                fontSize: '0.78rem',
                color: 'var(--ink-secondary)',
              }}
            >
              <strong style={{ color: 'var(--accent-brass)' }}>Promotion Trigger:</strong>{' '}
              {w.promotionTrigger}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

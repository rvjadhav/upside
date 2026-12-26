import { useEffect } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import {
  PILLAR_COLORS,
  formatCurrency,
  formatFlowMillions,
  formatMarketCap,
  formatSignedPct,
} from '../lib/formatters';
import { computeImpliedCagrPct, computeUpsidePct } from '../lib/quarterDiff';
import type { StockPick, StockQuarterDelta } from '../types/upside';

interface StockDossierDrawerProps {
  pick: StockPick | null;
  delta: StockQuarterDelta | null;
  onClose: () => void;
}

const PILLAR_LABELS: Array<{ key: keyof StockPick['pillars']; label: string }> = [
  { key: 'moat', label: 'Moat & Pricing Power' },
  { key: 'leadership', label: 'Leadership & Track Record' },
  { key: 'tamExpansion', label: 'TAM Expansion Runway' },
  { key: 'revenueDurability', label: 'Revenue Durability' },
  { key: 'valuationAsymmetry', label: 'Valuation Asymmetry' },
  { key: 'institutionalFlow', label: 'Institutional / 13F Flow' },
];

export function StockDossierDrawer({ pick, delta, onClose }: StockDossierDrawerProps) {
  useEffect(() => {
    if (!pick) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pick, onClose]);

  if (!pick) return null;

  const bearUp = computeUpsidePct(pick.currentPrice, pick.targets.bearTarget);
  const baseUp = computeUpsidePct(pick.currentPrice, pick.targets.baseTarget);
  const bullUp = computeUpsidePct(pick.currentPrice, pick.targets.bullTarget);
  const baseCagr = computeImpliedCagrPct(
    pick.currentPrice,
    pick.targets.baseTarget,
    pick.targets.horizonYears,
  );
  const street12mUp = computeUpsidePct(pick.currentPrice, pick.targets.analyst12mTarget);

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${pick.name} Research Dossier`}
      onClick={onClose}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 600, lineHeight: 1 }}>
                #{pick.rank}
              </span>
              <span className="font-mono" style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {pick.ticker}
              </span>
              <span className="tier-chip">{pick.tier}</span>
              <span className={`verdict-pill ${pick.earningsAudit.verdict.toLowerCase()}`}>
                {pick.earningsAudit.quarterReported}: {pick.earningsAudit.verdict}
              </span>
            </div>
            <h2
              className="font-serif"
              style={{ fontSize: '1.65rem', fontWeight: 500, marginTop: 6, letterSpacing: '-0.025em' }}
            >
              {pick.name}
            </h2>
            <div className="pillar-dot-line">
              <span className="legend-dot" style={{ background: PILLAR_COLORS[pick.pillar] }} />
              <span>{pick.pillar}</span>
              <span>·</span>
              <span>{pick.subSector}</span>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close stock dossier"
          >
            <X size={18} />
          </button>
        </div>

        {/* Snapshot Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 10,
            marginTop: 18,
          }}
        >
          <div className="target-rung">
            <div className="card-stat-label">Current Price</div>
            <div className="card-stat-val">{formatCurrency(pick.currentPrice)}</div>
            <div className="metric-sub">{formatMarketCap(pick.marketCapB)}</div>
          </div>
          <div className="target-rung base">
            <div className="card-stat-label">Base 3–5Y Upside</div>
            <div className="card-stat-val" style={{ color: 'var(--accent-emerald)' }}>
              {formatSignedPct(baseUp, 0)}
            </div>
            <div className="metric-sub">{baseCagr.toFixed(1)}% Implied CAGR</div>
          </div>
          <div className="target-rung">
            <div className="card-stat-label">Portfolio Weight</div>
            <div className="card-stat-val">{pick.weightPct}%</div>
            <div className="metric-sub">
              {delta && delta.weightDeltaPct !== 0
                ? `${delta.weightDeltaPct > 0 ? '+' : ''}${delta.weightDeltaPct}% QoQ`
                : 'Conviction Target'}
            </div>
          </div>
          <div className="target-rung">
            <div className="card-stat-label">Conviction Score</div>
            <div className="card-stat-val">{pick.convictionScore} / 100</div>
            <div className="metric-sub">
              {delta && delta.convictionDelta !== null && delta.convictionDelta !== 0
                ? `${delta.convictionDelta > 0 ? '+' : ''}${delta.convictionDelta} pts QoQ`
                : '6-Pillar Audited'}
            </div>
          </div>
        </div>

        {/* Quarter Change Banner */}
        <div
          style={{
            marginTop: 14,
            padding: '12px 14px',
            borderRadius: 10,
            background: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-hairline)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
          }}
        >
          <strong style={{ color: 'var(--accent-brass)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.07em', marginRight: 8 }}>
            Quarter Delta
          </strong>
          {pick.quarterChangeNote}
        </div>

        {/* Core Thesis */}
        <section className="drawer-section" style={{ marginTop: 18 }}>
          <h3 className="drawer-section-title">Why It Deserves a Top-10 Spot (2027–2031)</h3>
          <p className="drawer-prose">{pick.whyItDeservesSpot}</p>
        </section>

        {/* 3-5Y Target Ladder & Valuation */}
        <section className="drawer-section">
          <h3 className="drawer-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={17} color="var(--accent-emerald)" /> 3–5 Year Price Target Ladder &amp; Multiples
          </h3>
          <div className="target-ladder">
            <div className="target-rung">
              <div className="card-stat-label">12M Street Mean</div>
              <div className="card-stat-val">{formatCurrency(pick.targets.analyst12mTarget, 0)}</div>
              <div className="metric-sub">{formatSignedPct(street12mUp, 0)} · {pick.targets.analystConsensus}</div>
            </div>
            <div className="target-rung">
              <div className="card-stat-label">Bear 2030</div>
              <div className="card-stat-val">{formatCurrency(pick.targets.bearTarget, 0)}</div>
              <div className="metric-sub">{formatSignedPct(bearUp, 0)} upside</div>
            </div>
            <div className="target-rung base">
              <div className="card-stat-label">Base 2030</div>
              <div className="card-stat-val" style={{ color: 'var(--accent-emerald)' }}>
                {formatCurrency(pick.targets.baseTarget, 0)}
              </div>
              <div className="metric-sub">{formatSignedPct(baseUp, 0)} ({baseCagr.toFixed(1)}% CAGR)</div>
            </div>
            <div className="target-rung">
              <div className="card-stat-label">Bull 2030</div>
              <div className="card-stat-val">{formatCurrency(pick.targets.bullTarget, 0)}</div>
              <div className="metric-sub">{formatSignedPct(bullUp, 0)} upside</div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 10,
              marginTop: 12,
              fontSize: '0.8rem',
            }}
          >
            <div className="target-rung">
              <div className="card-stat-label">Valuation Multiples</div>
              <div className="font-mono" style={{ marginTop: 4, fontSize: '0.78rem', lineHeight: 1.65 }}>
                Fwd P/E: <strong>{pick.valuation.forwardPE ? `${pick.valuation.forwardPE.toFixed(1)}x` : 'N/A'}</strong>
                <br />
                P/S: <strong>{pick.valuation.priceToSales.toFixed(2)}x</strong> · P/FCF:{' '}
                <strong>{pick.valuation.priceToFcf ? `${pick.valuation.priceToFcf.toFixed(1)}x` : 'N/A'}</strong>
              </div>
            </div>
            <div className="target-rung">
              <div className="card-stat-label">Growth &amp; Margins</div>
              <div className="font-mono" style={{ marginTop: 4, fontSize: '0.78rem', lineHeight: 1.65 }}>
                TTM Rev: <strong>${pick.growth.ttmRevenueB.toFixed(2)}B (+{pick.growth.ttmRevGrowthPct}%)</strong>
                <br />
                OpM: <strong>{pick.growth.operatingMarginPct}%</strong> · FCFM: <strong>{pick.growth.fcfMarginPct}%</strong>
              </div>
            </div>
            <div className="target-rung">
              <div className="card-stat-label">3–5Y Forecast CAGR</div>
              <div className="font-mono" style={{ marginTop: 4, fontSize: '0.78rem', lineHeight: 1.65 }}>
                Rev CAGR: <strong>{pick.growth.expectedRevCagrPct}%</strong>
                <br />
                EPS/FCF CAGR: <strong>{pick.growth.expectedEpsCagrPct}%</strong>
              </div>
            </div>
          </div>
        </section>

        {/* 6-Pillar Conviction Breakdown */}
        <section className="drawer-section">
          <h3 className="drawer-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={17} color="var(--accent-brass)" /> 6-Pillar Conviction Scorecard
          </h3>
          <div className="pillar-meter-grid">
            {PILLAR_LABELS.map(({ key, label }) => {
              const score = pick.pillars[key];
              return (
                <div key={key}>
                  <div className="pillar-meter-top">
                    <span style={{ color: 'var(--ink-secondary)' }}>{label}</span>
                    <span className="font-mono">{score}/100</span>
                  </div>
                  <div className="pillar-meter-track">
                    <div className="pillar-meter-fill" style={{ width: `${score}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Moat, Competition, TAM & Leadership */}
        <section className="drawer-section">
          <h3 className="drawer-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={17} color="var(--accent-emerald)" /> Moat, Competition &amp; TAM Expansion
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div className="card-stat-label" style={{ marginBottom: 4 }}>Secular Tailwind</div>
              <p className="drawer-prose">{pick.secularTailwind}</p>
            </div>
            <div>
              <div className="card-stat-label" style={{ marginBottom: 4 }}>Structural Moat</div>
              <p className="drawer-prose">{pick.moatDetails}</p>
            </div>
            <div>
              <div className="card-stat-label" style={{ marginBottom: 4 }}>Competitive Landscape</div>
              <p className="drawer-prose">{pick.competitionLandscape}</p>
            </div>
            <div>
              <div className="card-stat-label" style={{ marginBottom: 4 }}>TAM Expansion Runway</div>
              <p className="drawer-prose">{pick.tamAnalysis}</p>
            </div>
          </div>
        </section>

        {/* Leadership */}
        <section className="drawer-section">
          <h3 className="drawer-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserCheck size={17} color="var(--accent-brass)" /> Leadership &amp; Track Record
          </h3>
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 10,
              background: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <strong>{pick.leadership.ceo}</strong>
              <span style={{ color: 'var(--ink-tertiary)', fontSize: '0.82rem' }}>
                {pick.leadership.role} · {pick.leadership.tenureYears} yrs
              </span>
              {pick.leadership.founderLed && <span className="tier-chip">Founder-Led</span>}
            </div>
            <p className="drawer-prose" style={{ fontSize: '0.84rem' }}>
              {pick.leadership.trackRecord}
            </p>
          </div>
        </section>

        {/* Latest Earnings Call Audit */}
        <section className="drawer-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <h3 className="drawer-section-title" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={17} color="var(--accent-emerald)" /> Earnings Call Audit ({pick.earningsAudit.quarterReported})
            </h3>
            <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--ink-tertiary)' }}>
              Call Date: {pick.earningsAudit.callDate}
            </span>
          </div>

          <p style={{ marginTop: 10, fontWeight: 600, fontSize: '0.9rem' }}>
            {pick.earningsAudit.headline}
          </p>

          <ul className="audit-list">
            {pick.earningsAudit.keyMetrics.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>

          <div
            style={{
              marginTop: 12,
              padding: '10px 12px',
              borderRadius: 8,
              background: 'var(--bg-surface-alt)',
              fontSize: '0.82rem',
              color: 'var(--ink-secondary)',
            }}
          >
            <strong style={{ color: 'var(--ink-primary)' }}>Guidance Signal:</strong>{' '}
            {pick.earningsAudit.guidanceShift}
          </div>

          <div style={{ marginTop: 16 }}>
            <div
              className="card-stat-label"
              style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-crimson)' }}
            >
              <AlertTriangle size={13} /> Thesis-Breaker Triggers (Monitored Every Quarter)
            </div>
            <ul className="audit-list risk">
              {pick.earningsAudit.thesisBreakers.map((tb) => (
                <li key={tb}>{tb}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Paper Trail Cross-Check */}
        <section className="drawer-section">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '16px 18px',
              borderRadius: 12,
              background: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-hairline)',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="card-stat-label">Paper Trail 13F Cross-Check (Dec 24, 2026)</div>
              <div className="font-mono" style={{ fontSize: '0.86rem', marginTop: 5 }}>
                <strong>{pick.paperTrail.elite50Holders}</strong> Elite-50 Funds ({pick.paperTrail.totalHolders} total) · Net Flow:{' '}
                <strong>{formatFlowMillions(pick.paperTrail.netEstFlowM)}</strong> ·{' '}
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>
                  {pick.paperTrail.signalVerdict}
                </span>
              </div>
            </div>
            <a
              href="https://rvjadhav.github.io/paper-trail/"
              target="_blank"
              rel="noreferrer"
              className="filter-pill"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              Inspect on Paper Trail <ExternalLink size={13} />
            </a>
          </div>
        </section>
      </aside>
    </div>
  );
}

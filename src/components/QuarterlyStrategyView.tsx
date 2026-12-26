import { CheckCircle2, Cpu, Database, GitPullRequest, RefreshCw, ShieldAlert } from 'lucide-react';

export function QuarterlyStrategyView() {
  return (
    <section aria-label="Dynamic Quarterly Update Architecture">
      <div className="section-header">
        <div>
          <h2 className="section-title">Dynamic Quarterly Update Strategy</h2>
          <p className="section-sub">
            A 3-layer, auditable architecture designed so live valuation math stays fresh automatically while quarterly conviction changes are grounded in earnings call reviews and approved via GitHub Pull Request.
          </p>
        </div>
      </div>

      {/* 3-Layer Architecture Cards */}
      <div className="strategy-grid">
        <article className="strategy-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="strategy-step-num">Layer 01 · Storage</span>
            <Database size={18} color="var(--accent-brass)" />
          </div>
          <h3 className="font-serif" style={{ fontSize: '1.28rem', fontWeight: 500 }}>
            Immutable Quarterly Snapshot Ledger
          </h3>
          <p className="drawer-prose" style={{ fontSize: '0.85rem' }}>
            Every quarter is stored as a permanent, versioned JSON file under{' '}
            <code className="font-mono">public/data/quarters/YYYY-QN.json</code> indexed by{' '}
            <code className="font-mono">manifest.json</code>. Nothing is overwritten—so the dashboard can compute exact quarter-over-quarter rank moves, weight turnover, conviction deltas, target revisions, entries, and exits for any historical period.
          </p>
          <ul className="audit-list">
            <li>Schema-validated: exactly 10 ranked picks, weights strictly sum to 100%</li>
            <li>Every pick stores a structured 6-pillar score + earnings call audit</li>
            <li>Zero database or server hosting cost—100% static GitHub Pages delivery</li>
          </ul>
        </article>

        <article className="strategy-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="strategy-step-num">Layer 02 · Automated Sync</span>
            <RefreshCw size={18} color="var(--accent-emerald)" />
          </div>
          <h3 className="font-serif" style={{ fontSize: '1.28rem', fontWeight: 500 }}>
            Weekly Live Market &amp; Paper Trail Sync
          </h3>
          <p className="drawer-prose" style={{ fontSize: '0.85rem' }}>
            Between earnings seasons, <code className="font-mono">pipeline/refresh_market_data.py</code> runs via GitHub Actions every weekend (or on-demand) to update live share prices, market caps, 52-week drawdowns, recalculated 3–5Y upside %, implied CAGR, and Paper Trail Elite-50 13F signals—without touching qualitative ranks or theses.
          </p>
          <ul className="audit-list">
            <li>Syncs directly from <code className="font-mono">rvjadhav/paper-trail</code> data-snapshot &amp; Yahoo Finance</li>
            <li>Keeps upside &amp; valuation asymmetry live as prices move mid-quarter</li>
            <li>Auto-validates JSON schema before committing &amp; rebuilding Pages</li>
          </ul>
        </article>

        <article className="strategy-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="strategy-step-num">Layer 03 · Earnings Review</span>
            <GitPullRequest size={18} color="var(--accent-cobalt)" />
          </div>
          <h3 className="font-serif" style={{ fontSize: '1.28rem', fontWeight: 500 }}>
            Post-Earnings Conviction PR Workflow
          </h3>
          <p className="drawer-prose" style={{ fontSize: '0.85rem' }}>
            After each quarterly earnings cycle closes (Mar 1, Jun 1, Sep 1, Dec 1), a scheduled AI Research Agent (or manual <code className="font-mono">workflow_dispatch</code>) audits all 10 holdings + 5 Watchlist contenders against their earnings transcripts, SEC 10-Q filings, and Thesis-Breaker rules—opening a GitHub PR with a structured diff table for your review &amp; one-click merge.
          </p>
          <ul className="audit-list">
            <li>Human-in-the-loop gate: no black-box ranking swaps without PR approval</li>
            <li>Enforces explicit "What Changed &amp; Why" narrative on every rank/weight delta</li>
            <li>Merging PR triggers automatic build &amp; GitHub Pages deployment</li>
          </ul>
        </article>
      </div>

      {/* Rubric & Gate Panel */}
      <div className="analytics-grid" style={{ marginBottom: 0 }}>
        <div className="panel" style={{ padding: 24 }}>
          <h3 className="drawer-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={17} color="var(--accent-emerald)" /> 6-Pillar Quarterly Scoring Rubric
          </h3>
          <p className="drawer-prose" style={{ fontSize: '0.85rem', marginBottom: 14 }}>
            Each of the 10 holdings and 5 Watchlist contenders is re-scored after every quarterly earnings call across six weighted dimensions:
          </p>

          <div className="allocation-bars">
            {[
              { name: 'Moat & Pricing Power', wt: 25, desc: 'Switching costs, physics/network monopolies, gross margin resilience' },
              { name: 'TAM Expansion Runway', wt: 20, desc: 'New S-curves (inference, physical AI, international, orbital)' },
              { name: 'Valuation Asymmetry', wt: 20, desc: '3–5Y Base/Bull upside & implied CAGR vs. current multiple' },
              { name: 'Leadership & Track Record', wt: 15, desc: 'Founder/operator execution, capital allocation, guidance integrity' },
              { name: 'Revenue Durability', wt: 10, desc: 'Backlog visibility, FCF conversion, secular vs. cyclical mix' },
              { name: 'Institutional / Paper Trail Flow', wt: 10, desc: 'Elite-50 13F accumulation, cluster initiations, Form 4 buys' },
            ].map((r) => (
              <div
                key={r.name}
                style={{
                  padding: '10px 12px',
                  borderRadius: 9,
                  background: 'var(--bg-surface-alt)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{r.name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-tertiary)' }}>{r.desc}</div>
                </div>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--accent-brass)', whiteSpace: 'nowrap' }}>
                  {r.wt}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h3 className="drawer-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={17} color="var(--accent-crimson)" /> Automated Rotation &amp; Thesis-Breaker Gate
            </h3>
            <p className="drawer-prose" style={{ fontSize: '0.84rem' }}>
              To prevent momentum chasing while protecting conviction, a stock is flagged for rotation out of the Top 10 only when one of three gates triggers:
            </p>
            <ul className="audit-list risk">
              <li>
                <strong>Thesis-Breaker Hit:</strong> Any stock-specific kill switch fires on the earnings call (e.g., gross margin breach, flagship customer loss, backlog contraction).
              </li>
              <li>
                <strong>Conviction Gap ≥ 6 pts:</strong> A Watchlist contender outscores an incumbent by ≥ 6 conviction points for two consecutive quarters OR after a ≥ 35% dislocation.
              </li>
              <li>
                <strong>Valuation Exhaustion:</strong> 3–5Y Base upside compresses below +60% (&lt;12.5% implied CAGR) paired with Paper Trail Consensus Exit/Trim signals.
              </li>
            </ul>
          </div>

          <div>
            <div className="card-stat-label" style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={13} color="var(--accent-emerald)" /> Quarterly Release Cadence &amp; CLI Flow
            </div>
            <pre className="code-block">
{`# 1. Sync live prices + Paper Trail 13F signals (weekly CI)
python3 pipeline/refresh_market_data.py

# 2. Validate new quarterly snapshot & emit PR diff table
python3 pipeline/validate_snapshots.py --pr-summary

# 3. Merge PR -> GitHub Actions deploys to GitHub Pages`}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

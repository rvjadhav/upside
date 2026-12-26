import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  ExternalLink,
  GitCompareArrows,
  Layers,
  Moon,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { QuarterDiffView } from './components/QuarterDiffView';
import { QuarterlyStrategyView } from './components/QuarterlyStrategyView';
import { StockDossierDrawer } from './components/StockDossierDrawer';
import { StockTableAndCards } from './components/StockTableAndCards';
import { UpsideMatrixChart } from './components/UpsideMatrixChart';
import { formatSignedPct } from './lib/formatters';
import {
  type UpsideScenario,
  computePortfolioMetrics,
  computeQuarterDiff,
} from './lib/quarterDiff';
import type { QuarterManifest, QuarterSnapshot, StockPick } from './types/upside';

type ActiveTab = 'ledger' | 'diff' | 'strategy';
type ThemeMode = 'light' | 'dark';

const BASE_URL = import.meta.env.BASE_URL;

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = window.localStorage.getItem('upside-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [manifest, setManifest] = useState<QuarterManifest | null>(null);
  const [snapshots, setSnapshots] = useState<Record<string, QuarterSnapshot>>({});
  const [selectedQuarterId, setSelectedQuarterId] = useState<string>('');
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('ledger');
  const [scenario, setScenario] = useState<UpsideScenario>('base');
  const [hoveredTicker, setHoveredTicker] = useState<string | null>(null);
  const [selectedPick, setSelectedPick] = useState<StockPick | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('upside-theme', theme);
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    async function loadAll() {
      try {
        const manifestRes = await fetch(`${BASE_URL}data/quarters/manifest.json`);
        if (!manifestRes.ok) {
          throw new Error(`Failed to load quarterly manifest (${manifestRes.status})`);
        }
        const m = (await manifestRes.json()) as QuarterManifest;
        const loaded: Record<string, QuarterSnapshot> = {};

        await Promise.all(
          m.quarters.map(async (q) => {
            const res = await fetch(`${BASE_URL}data/quarters/${q.file}`);
            if (!res.ok) throw new Error(`Failed to load snapshot ${q.file}`);
            loaded[q.quarterId] = (await res.json()) as QuarterSnapshot;
          }),
        );

        if (!cancelled) {
          setManifest(m);
          setSnapshots(loaded);
          setSelectedQuarterId(m.latestQuarterId);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
        }
      }
    }
    loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentSnapshot = selectedQuarterId ? snapshots[selectedQuarterId] ?? null : null;

  const priorSnapshot = useMemo(() => {
    if (!manifest || !selectedQuarterId) return null;
    const idx = manifest.quarters.findIndex((q) => q.quarterId === selectedQuarterId);
    if (idx < 0 || idx + 1 >= manifest.quarters.length) return null;
    const priorId = manifest.quarters[idx + 1].quarterId;
    return snapshots[priorId] ?? null;
  }, [manifest, selectedQuarterId, snapshots]);

  const diffReport = useMemo(() => {
    if (!currentSnapshot) return null;
    return computeQuarterDiff(currentSnapshot, priorSnapshot);
  }, [currentSnapshot, priorSnapshot]);

  const metrics = useMemo(() => {
    if (!currentSnapshot) return null;
    return computePortfolioMetrics(currentSnapshot.picks, scenario);
  }, [currentSnapshot, scenario]);

  const selectedDelta = useMemo(() => {
    if (!selectedPick || !diffReport) return null;
    return diffReport.deltas.find((d) => d.ticker === selectedPick.ticker) ?? null;
  }, [selectedPick, diffReport]);

  if (loadError) {
    return (
      <div className="container" style={{ paddingTop: 64 }}>
        <div className="panel" style={{ padding: 28 }}>
          <h1 className="font-serif" style={{ fontSize: '1.6rem' }}>
            Unable to load quarterly ledger
          </h1>
          <p style={{ marginTop: 8, color: 'var(--ink-secondary)' }}>{loadError}</p>
        </div>
      </div>
    );
  }

  if (!manifest || !currentSnapshot || !diffReport || !metrics) {
    return (
      <div className="container" style={{ paddingTop: 80, textAlign: 'center', color: 'var(--ink-tertiary)' }}>
        <p className="font-mono" style={{ fontSize: '0.86rem' }}>
          Loading Upside quarterly conviction ledger…
        </p>
      </div>
    );
  }

  const totalChangesBadge =
    diffReport.rankMoversCount + diffReport.newEntriesCount + diffReport.exitsCount;

  return (
    <div className="app-shell">
      {/* Sticky Editorial Masthead */}
      <header className="masthead">
        <div className="container masthead-inner">
          <div className="brand-group">
            <div className="brand-mark">
              <TrendingUp size={20} color="var(--accent-emerald)" strokeWidth={2.3} />
              <span className="brand-title">UPSIDE</span>
            </div>
            <span className="brand-edition">3–5Y Tech Conviction Ledger</span>
          </div>

          <nav className="nav-tabs" role="tablist" aria-label="Dashboard sections">
            <button
              id="tab-ledger"
              type="button"
              role="tab"
              className="nav-tab"
              aria-selected={activeTab === 'ledger'}
              onClick={() => setActiveTab('ledger')}
            >
              <TrendingUp size={15} />
              Conviction Ledger
            </button>
            <button
              id="tab-diff"
              type="button"
              role="tab"
              className="nav-tab"
              aria-selected={activeTab === 'diff'}
              onClick={() => setActiveTab('diff')}
            >
              <GitCompareArrows size={15} />
              What Changed &amp; Why
              {totalChangesBadge > 0 && <span className="tab-count">{totalChangesBadge}</span>}
            </button>
            <button
              id="tab-strategy"
              type="button"
              role="tab"
              className="nav-tab"
              aria-selected={activeTab === 'strategy'}
              onClick={() => setActiveTab('strategy')}
            >
              <Layers size={15} />
              Quarterly Engine
            </button>
          </nav>

          <div className="masthead-controls">
            <div className="quarter-select-wrap">
              <Calendar size={14} color="var(--ink-tertiary)" />
              <select
                id="quarter-selector"
                aria-label="Select research quarter"
                className="quarter-select"
                value={selectedQuarterId}
                onChange={(e) => {
                  setSelectedQuarterId(e.target.value);
                  setSelectedPick(null);
                }}
              >
                {manifest.quarters.map((q) => (
                  <option key={q.quarterId} value={q.quarterId}>
                    {q.label} · {q.asOfDate}
                  </option>
                ))}
              </select>
            </div>

            <button
              id="theme-toggle-btn"
              type="button"
              className="icon-btn"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              title={`Switch to ${theme === 'light' ? 'Obsidian Dark' : 'Editorial Paper'} mode`}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Hero & Portfolio KPI Strip */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="hero-kicker">
                <span>{currentSnapshot.label} Research Edition</span>
                <span className="hero-kicker-dot" />
                <span>{currentSnapshot.horizonLabel}</span>
                <span className="hero-kicker-dot" />
                <span>As of {currentSnapshot.asOfDate}</span>
              </div>
              <h1 className="hero-title">{currentSnapshot.macroThesisTitle}</h1>
              <p className="hero-summary">{currentSnapshot.macroThesisSummary}</p>
            </div>

            <div className="hero-right">
              <div className="scenario-bar" role="group" aria-label="Select 3 to 5 year return scenario">
                <span className="scenario-label">Upside Case</span>
                {(['bear', 'base', 'bull'] as UpsideScenario[]).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    className="scenario-btn"
                    aria-pressed={scenario === sc}
                    onClick={() => setScenario(sc)}
                  >
                    {sc === 'bear' ? 'Bear' : sc === 'base' ? 'Base' : 'Bull'}
                  </button>
                ))}
              </div>

              {diffReport.hasComparison && (
                <button
                  type="button"
                  className="diff-banner-btn"
                  onClick={() => setActiveTab('diff')}
                >
                  <div>
                    <div className="diff-banner-title">
                      {diffReport.priorQuarterId} → {diffReport.currentQuarterId} Post-Earnings Audit
                    </div>
                    <div className="diff-banner-desc">
                      {diffReport.rankMoversCount} rank moves · {diffReport.newEntriesCount} new entry (ALAB) ·{' '}
                      {diffReport.exitsCount} rotation (CRWD) · {diffReport.weightTurnoverPct}% turnover
                    </div>
                  </div>
                  <ArrowUpRight size={18} color="var(--accent-brass)" style={{ flexShrink: 0 }} />
                </button>
              )}
            </div>
          </div>

          <div className="kpi-strip">
            <div className="kpi-card">
              <div className="kpi-label">Weighted 3–5Y Upside ({scenario})</div>
              <div className="kpi-value positive">
                {formatSignedPct(metrics.weightedUpsidePct, 1)}
              </div>
              <div className="kpi-sub">
                {metrics.weightedImpliedCagrPct.toFixed(1)}% implied annual CAGR
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Expected 3–5Y Rev CAGR</div>
              <div className="kpi-value">{metrics.weightedExpectedRevCagrPct.toFixed(1)}%</div>
              <div className="kpi-sub">
                Weighted TTM growth: +{metrics.weightedRevGrowthPct.toFixed(1)}% YoY
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Weighted FCF Margin</div>
              <div className="kpi-value">{metrics.weightedFcfMarginPct.toFixed(1)}%</div>
              <div className="kpi-sub">Self-funding high-moat compounding</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Avg Conviction Score</div>
              <div className="kpi-value">
                {metrics.weightedConviction.toFixed(1)}
                <span style={{ fontSize: '0.9rem', color: 'var(--ink-tertiary)' }}>/100</span>
              </div>
              <div className="kpi-sub">6-pillar post-earnings audit</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Paper Trail Elite-50 13F</div>
              <div className="kpi-value">{metrics.totalElite50Signals}</div>
              <div className="kpi-sub">Combined elite-fund positions across 10 names</div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Workspace View */}
      <main className="main-content">
        <div className="container">
          {activeTab === 'ledger' && (
            <>
              <UpsideMatrixChart
                picks={currentSnapshot.picks}
                scenario={scenario}
                hoveredTicker={hoveredTicker}
                onHoverTicker={setHoveredTicker}
                onSelectPick={setSelectedPick}
              />
              <StockTableAndCards
                picks={currentSnapshot.picks}
                diff={diffReport}
                scenario={scenario}
                hoveredTicker={hoveredTicker}
                onHoverTicker={setHoveredTicker}
                onSelectPick={setSelectedPick}
              />
            </>
          )}

          {activeTab === 'diff' && (
            <QuarterDiffView
              current={currentSnapshot}
              diff={diffReport}
              onSelectPick={setSelectedPick}
            />
          )}

          {activeTab === 'strategy' && <QuarterlyStrategyView />}
        </div>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>UPSIDE</strong> · Research snapshot as of {currentSnapshot.asOfDate} · Last
            market sync: {manifest.lastMarketSyncUtc.slice(0, 10)} · For research &amp; analytical
            purposes only, not personalized financial advice.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <a
              href="https://rvjadhav.github.io/paper-trail/"
              target="_blank"
              rel="noreferrer"
              className="footer-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              Paper Trail 13F Intelligence <ExternalLink size={13} />
            </a>
            <a
              href="https://github.com/rvjadhav/upside"
              target="_blank"
              rel="noreferrer"
              className="footer-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              GitHub Repository <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </footer>

      {/* Slide-Over Research Dossier */}
      <StockDossierDrawer
        pick={selectedPick}
        delta={selectedDelta}
        onClose={() => setSelectedPick(null)}
      />
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  ALL_PILLARS,
  PILLAR_COLORS,
  formatCompactCurrency,
  formatCurrency,
  formatSignedPct,
} from '../lib/formatters';
import {
  type UpsideScenario,
  computeImpliedCagrPct,
  computePortfolioMetrics,
  computeUpsidePct,
  getTargetForScenario,
} from '../lib/quarterDiff';
import type { SecularPillar, StockPick } from '../types/upside';

interface UpsideMatrixChartProps {
  picks: StockPick[];
  scenario: UpsideScenario;
  hoveredTicker: string | null;
  onHoverTicker: (ticker: string | null) => void;
  onSelectPick: (pick: StockPick) => void;
}

const CAPITAL_PRESETS = [25_000, 100_000, 250_000, 1_000_000];

export function UpsideMatrixChart({
  picks,
  scenario,
  hoveredTicker,
  onHoverTicker,
  onSelectPick,
}: UpsideMatrixChartProps) {
  const [capital, setCapital] = useState<number>(100_000);

  const chartModel = useMemo(() => {
    const width = 680;
    const height = 340;
    const pad = { top: 24, right: 32, bottom: 44, left: 56 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const points = picks.map((p) => {
      const target = getTargetForScenario(p, scenario);
      const upside = computeUpsidePct(p.currentPrice, target);
      const cagr = computeImpliedCagrPct(p.currentPrice, target, p.targets.horizonYears);
      return {
        pick: p,
        xVal: p.growth.expectedRevCagrPct,
        yVal: upside,
        cagr,
        target,
      };
    });

    const minX = 12;
    const maxX = Math.max(54, ...points.map((pt) => pt.xVal + 5));
    const minY = Math.min(20, ...points.map((pt) => Math.floor((pt.yVal - 15) / 20) * 20));
    const maxY = Math.max(160, ...points.map((pt) => Math.ceil((pt.yVal + 25) / 25) * 25));

    const sx = (v: number) => pad.left + ((v - minX) / (maxX - minX)) * plotW;
    const sy = (v: number) => pad.top + plotH - ((v - minY) / (maxY - minY)) * plotH;

    const xTicks = [15, 25, 35, 45, 50].filter((t) => t >= minX && t <= maxX);
    const stepY = maxY - minY > 220 ? 75 : 50;
    const yTicks: number[] = [];
    for (let y = Math.ceil(minY / stepY) * stepY; y <= maxY; y += stepY) {
      yTicks.push(y);
    }

    return { width, height, pad, plotW, plotH, points, sx, sy, xTicks, yTicks };
  }, [picks, scenario]);

  const bearStats = useMemo(() => computePortfolioMetrics(picks, 'bear'), [picks]);
  const baseStats = useMemo(() => computePortfolioMetrics(picks, 'base'), [picks]);
  const bullStats = useMemo(() => computePortfolioMetrics(picks, 'bull'), [picks]);

  const pillarWeights = useMemo(() => {
    const sums = new Map<SecularPillar, number>();
    for (const pillar of ALL_PILLARS) sums.set(pillar, 0);
    for (const p of picks) {
      sums.set(p.pillar, (sums.get(p.pillar) ?? 0) + p.weightPct);
    }
    return ALL_PILLARS.map((pillar) => ({
      pillar,
      weightPct: sums.get(pillar) ?? 0,
      color: PILLAR_COLORS[pillar],
    }));
  }, [picks]);

  const activePoint =
    chartModel.points.find((pt) => pt.pick.ticker === hoveredTicker) ?? null;

  return (
    <section className="analytics-grid" aria-label="Portfolio Asymmetry Matrix and Simulator">
      <div className="panel chart-panel">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 8,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2 className="section-title" style={{ fontSize: '1.28rem' }}>
              3–5 Year Upside vs. Expected Revenue CAGR
            </h2>
            <p className="section-sub" style={{ fontSize: '0.8rem' }}>
              Bubble area encodes portfolio weight. Hover to inspect; click any node to open its research dossier.
            </p>
          </div>
          {activePoint ? (
            <div
              className="font-mono"
              style={{
                fontSize: '0.76rem',
                padding: '6px 10px',
                borderRadius: 8,
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <strong>{activePoint.pick.ticker}</strong> · {formatCurrency(activePoint.pick.currentPrice)} →{' '}
              <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>
                {formatCurrency(activePoint.target, 0)} ({formatSignedPct(activePoint.yVal, 0)})
              </span>
            </div>
          ) : (
            <div
              className="font-mono"
              style={{ fontSize: '0.73rem', color: 'var(--ink-tertiary)', paddingTop: 4 }}
            >
              Scenario: {scenario.toUpperCase()} CASE
            </div>
          )}
        </div>

        <svg
          className="scatter-svg"
          viewBox={`0 0 ${chartModel.width} ${chartModel.height}`}
          role="img"
          aria-label="Scatter plot comparing 3 to 5 year expected revenue CAGR against upside potential across the 10 holdings"
        >
          {/* Horizontal grid lines */}
          {chartModel.yTicks.map((tick) => {
            const y = chartModel.sy(tick);
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={chartModel.pad.left}
                  x2={chartModel.width - chartModel.pad.right}
                  y1={y}
                  y2={y}
                  stroke="var(--border-hairline)"
                  strokeDasharray={tick === 100 ? '4 4' : undefined}
                />
                <text
                  x={chartModel.pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--ink-tertiary)"
                  fontSize="11"
                  className="font-mono"
                >
                  +{tick}%
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines */}
          {chartModel.xTicks.map((tick) => {
            const x = chartModel.sx(tick);
            return (
              <g key={`x-${tick}`}>
                <line
                  x1={x}
                  x2={x}
                  y1={chartModel.pad.top}
                  y2={chartModel.height - chartModel.pad.bottom}
                  stroke="var(--border-hairline)"
                />
                <text
                  x={x}
                  y={chartModel.height - chartModel.pad.bottom + 18}
                  textAnchor="middle"
                  fill="var(--ink-tertiary)"
                  fontSize="11"
                  className="font-mono"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Axis Labels */}
          <text
            x={chartModel.pad.left + chartModel.plotW / 2}
            y={chartModel.height - 6}
            textAnchor="middle"
            fill="var(--ink-secondary)"
            fontSize="11"
            fontWeight="600"
          >
            Projected 3–5Y Revenue CAGR (%)
          </text>
          <text
            x={14}
            y={chartModel.pad.top + chartModel.plotH / 2}
            textAnchor="middle"
            fill="var(--ink-secondary)"
            fontSize="11"
            fontWeight="600"
            transform={`rotate(-90 14 ${chartModel.pad.top + chartModel.plotH / 2})`}
          >
            3–5Y Upside (%)
          </text>

          {/* Bubble Nodes */}
          {chartModel.points.map(({ pick, xVal, yVal }) => {
            const cx = chartModel.sx(xVal);
            const cy = chartModel.sy(yVal);
            const r = 8 + pick.weightPct * 0.78;
            const isHovered = hoveredTicker === pick.ticker;
            const dimmed = hoveredTicker !== null && !isHovered;
            const color = PILLAR_COLORS[pick.pillar];

            // Clean collision-free label placement for closely clustered pairs (e.g. TSM/NVDA, MELI/IOT)
            let labelX = cx;
            let labelY = cy - r - 6;
            let anchor: 'middle' | 'end' | 'start' = 'middle';
            if (pick.ticker === 'TSM') {
              labelX = cx - r - 6;
              labelY = cy + 4;
              anchor = 'end';
            } else if (pick.ticker === 'NVDA') {
              labelX = cx + r + 6;
              labelY = cy + 4;
              anchor = 'start';
            } else if (pick.ticker === 'MELI') {
              labelX = cx + r + 6;
              labelY = cy + 4;
              anchor = 'start';
            } else if (pick.ticker === 'IOT') {
              labelX = cx - r - 6;
              labelY = cy + 4;
              anchor = 'end';
            } else if (pick.ticker === 'SNPS') {
              labelX = cx;
              labelY = cy + r + 13;
              anchor = 'middle';
            }

            return (
              <g
                key={pick.ticker}
                style={{ cursor: 'pointer', transition: 'opacity 150ms ease' }}
                opacity={dimmed ? 0.32 : 1}
                onMouseEnter={() => onHoverTicker(pick.ticker)}
                onMouseLeave={() => onHoverTicker(null)}
                onClick={() => onSelectPick(pick)}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? r + 2.5 : r}
                  fill={color}
                  fillOpacity={isHovered ? 0.36 : 0.22}
                  stroke={color}
                  strokeWidth={isHovered ? 2.2 : 1.5}
                />
                <circle cx={cx} cy={cy} r={2.2} fill={color} />
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={anchor}
                  fill="var(--ink-primary)"
                  fontSize="10.5"
                  fontWeight="700"
                  className="font-mono"
                >
                  {pick.ticker}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="chart-legend">
          {ALL_PILLARS.map((pillar) => (
            <span key={pillar} className="legend-item">
              <span className="legend-dot" style={{ background: PILLAR_COLORS[pillar] }} />
              {pillar}
            </span>
          ))}
        </div>
      </div>

      {/* Interactive Capital Allocator & Thematic Weight Breakdown */}
      <div className="panel simulator-panel">
        <div>
          <h2 className="section-title" style={{ fontSize: '1.28rem' }}>
            Portfolio Projection &amp; Pillar Weights
          </h2>
          <p className="section-sub" style={{ fontSize: '0.8rem' }}>
            Simulate a 10-stock conviction-weighted allocation over the 2027–2031 horizon.
          </p>

          <div className="capital-input-row">
            <label className="capital-input-box" htmlFor="capital-input">
              <span className="font-mono" style={{ color: 'var(--ink-tertiary)' }}>
                $
              </span>
              <input
                id="capital-input"
                type="number"
                min={1000}
                step={5000}
                value={capital}
                onChange={(e) => setCapital(Math.max(1000, Number(e.target.value) || 0))}
                className="capital-input"
                aria-label="Simulated portfolio capital in USD"
              />
            </label>
          </div>

          <div className="preset-chips" style={{ marginTop: 8 }}>
            {CAPITAL_PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                className="preset-chip"
                aria-pressed={capital === amt}
                onClick={() => setCapital(amt)}
              >
                {formatCompactCurrency(amt)}
              </button>
            ))}
          </div>
        </div>

        <div className="sim-projection-grid">
          <div className={`sim-case ${scenario === 'bear' ? 'active' : ''}`}>
            <div className="sim-case-label">Bear 2030</div>
            <div className="sim-case-val">
              {formatCompactCurrency(capital * (1 + bearStats.weightedUpsidePct / 100))}
            </div>
            <div className="sim-case-gain">
              {formatSignedPct(bearStats.weightedUpsidePct, 0)} · {bearStats.weightedImpliedCagrPct.toFixed(1)}%/yr
            </div>
          </div>

          <div className={`sim-case ${scenario === 'base' ? 'active' : ''}`}>
            <div className="sim-case-label">Base 2030</div>
            <div className="sim-case-val emerald">
              {formatCompactCurrency(capital * (1 + baseStats.weightedUpsidePct / 100))}
            </div>
            <div className="sim-case-gain">
              {formatSignedPct(baseStats.weightedUpsidePct, 0)} · {baseStats.weightedImpliedCagrPct.toFixed(1)}%/yr
            </div>
          </div>

          <div className={`sim-case ${scenario === 'bull' ? 'active' : ''}`}>
            <div className="sim-case-label">Bull 2030</div>
            <div className="sim-case-val">
              {formatCompactCurrency(capital * (1 + bullStats.weightedUpsidePct / 100))}
            </div>
            <div className="sim-case-gain">
              {formatSignedPct(bullStats.weightedUpsidePct, 0)} · {bullStats.weightedImpliedCagrPct.toFixed(1)}%/yr
            </div>
          </div>
        </div>

        <div>
          <div
            style={{
              fontSize: '0.71rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontWeight: 700,
              color: 'var(--ink-tertiary)',
              marginBottom: 10,
            }}
          >
            Secular Pillar Allocation (100% Invested)
          </div>
          <div className="allocation-bars">
            {pillarWeights.map((pw) => (
              <div key={pw.pillar} className="alloc-row">
                <span style={{ color: 'var(--ink-secondary)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {pw.pillar}
                </span>
                <div className="alloc-track">
                  <div
                    className="alloc-fill"
                    style={{ width: `${pw.weightPct}%`, background: pw.color }}
                  />
                </div>
                <span className="font-mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                  {pw.weightPct}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

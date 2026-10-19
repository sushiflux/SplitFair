import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import type { CalculationResult } from '../types';
import { formatCurrency, formatPercent } from '../utils/calculations';

interface DistributionChartProps {
  calculation: CalculationResult;
}

interface DonutRawSegment {
  label: string;
  amount: number;
  percent: number;
  color: string;
  subtitle: string;
}

function computeDonutSegments(rawSegments: DonutRawSegment[], circumference: number) {
  let cumulative = 0;
  return rawSegments.map((seg) => {
    const strokeDasharray = `${(seg.percent / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((cumulative / 100) * circumference);
    cumulative += seg.percent;
    return {
      ...seg,
      strokeDasharray,
      strokeDashoffset,
    };
  });
}

export const DistributionChart: React.FC<DistributionChartProps> = ({ calculation }) => {
  const [chartMode, setChartMode] = useState<'persons' | 'categories'>('persons');

  const { totalExpenses, personResults, categorySummaries } = calculation;

  // Daten für das SVG Donut-Diagramm
  const segments: DonutRawSegment[] = chartMode === 'persons'
    ? personResults.map((r) => ({
        label: r.person.name,
        amount: r.finalShare,
        percent: r.sharePercentageOfTotal,
        color: r.person.color,
        subtitle: `Netto: ${formatCurrency(r.person.netIncome)}`,
      }))
    : categorySummaries.map((c) => ({
        label: c.name,
        amount: c.amount,
        percent: c.percent,
        color: c.color,
        subtitle: `${formatPercent(c.percent)} aller Fixkosten`,
      }));

  // SVG Donut Koordinaten berechnen
  const radius = 68;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;
  const computedSegments = computeDonutSegments(segments, circumference);

  return (
    <div className="chart-card card">
      <div className="chart-card-header">
        <div className="section-title-wrap">
          <Icon icon="solar:pie-chart-2-bold-duotone" width="22" height="22" className="text-primary" />
          <h3 className="section-title">Visuelle Aufteilung (Diagramm)</h3>
        </div>

        {/* Umschalter Personen vs. Kategorien */}
        <div className="chart-toggle-group">
          <button
            type="button"
            className={`chart-toggle-btn ${chartMode === 'persons' ? 'active' : ''}`}
            onClick={() => setChartMode('persons')}
          >
            <Icon icon="solar:users-group-two-rounded-bold" width="16" height="16" />
            <span>Nach Personen</span>
          </button>
          <button
            type="button"
            className={`chart-toggle-btn ${chartMode === 'categories' ? 'active' : ''}`}
            onClick={() => setChartMode('categories')}
          >
            <Icon icon="solar:widget-2-bold" width="16" height="16" />
            <span>Nach Kategorien</span>
          </button>
        </div>
      </div>

      <div className="chart-body-layout">
        {/* SVG Donut */}
        <div className="donut-wrapper">
          <svg viewBox="0 0 180 180" className="donut-svg" width="170" height="170">
            {/* Hintergrund-Ring */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="transparent"
              stroke="var(--bg-elevated)"
              strokeWidth={strokeWidth}
            />

            {/* Farbsegmente */}
            {computedSegments.map((seg, idx) => {
              return (
                <circle
                  key={`${seg.label}-${idx}`}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  strokeLinecap="butt"
                  transform="rotate(-90 90 90)"
                  className="donut-segment"
                >
                  <title>{`${seg.label}: ${formatCurrency(seg.amount)} (${formatPercent(seg.percent)})`}</title>
                </circle>
              );
            })}
          </svg>

          {/* Text in der Donut-Mitte */}
          <div className="donut-center-label">
            <span className="center-hint">Gesamt</span>
            <strong className="center-value">{formatCurrency(totalExpenses)}</strong>
            <span className="center-period">pro Monat</span>
          </div>
        </div>

        {/* Legende & Details */}
        <div className="chart-legend-grid">
          {segments.map((seg, idx) => (
            <div key={`${seg.label}-${idx}`} className="chart-legend-row">
              <div className="legend-label-group">
                <span className="legend-badge-dot" style={{ backgroundColor: seg.color }} />
                <div>
                  <div className="legend-title">{seg.label}</div>
                  <div className="legend-subtitle">{seg.subtitle}</div>
                </div>
              </div>
              <div className="legend-values">
                <strong className="legend-amount">{formatCurrency(seg.amount)}</strong>
                <span className="legend-percent-tag" style={{ backgroundColor: `${seg.color}20`, color: seg.color }}>
                  {formatPercent(seg.percent)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

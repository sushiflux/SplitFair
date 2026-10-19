import React from 'react';
import { Icon } from '@iconify/react';
import type { CalculationResult, SplitModel } from '../types';
import { ModelSelector } from './ModelSelector';
import { formatCurrency, formatPercent } from '../utils/calculations';

interface CalculationOverviewProps {
  calculation: CalculationResult;
  onChangeModel: (model: SplitModel) => void;
}

export const CalculationOverview: React.FC<CalculationOverviewProps> = ({
  calculation,
  onChangeModel,
}) => {
  const { totalIncome, totalExpenses, personResults, model } = calculation;
  const householdExpenseRatio = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : 0;

  return (
    <div className="calculation-overview-section card highlight-card">
      {/* Header mit Titel & dem schlanken Modell-Umschalter direkt an Ort und Stelle */}
      <div className="overview-header-compact">
        <div className="section-title-wrap">
          <Icon icon="solar:chart-2-bold-duotone" width="20" height="20" className="text-primary" />
          <h2 className="section-title">Ergebnis & Faire Aufteilung</h2>
        </div>
        <ModelSelector currentModel={model} onChangeModel={onChangeModel} />
      </div>

      {/* Kompakte KPI Leiste */}
      <div className="kpi-compact-strip">
        <div className="kpi-compact-item">
          <span className="kpi-mini-label">Gemeinsames Netto</span>
          <span className="kpi-compact-val">{formatCurrency(totalIncome)}</span>
        </div>
        <div className="kpi-divider" />
        <div className="kpi-compact-item">
          <span className="kpi-mini-label">Monatliche Fixkosten</span>
          <span className="kpi-compact-val text-primary">{formatCurrency(totalExpenses)}</span>
        </div>
        <div className="kpi-divider" />
        <div className="kpi-compact-item">
          <span className="kpi-mini-label">Fixkostenquote</span>
          <span className="kpi-compact-val text-warning">{formatPercent(householdExpenseRatio)}</span>
        </div>
      </div>

      {/* Detaillierte Ergebnis-Karten pro Person (Schlank & Nebenläufig) */}
      <div className="person-results-grid-compact">
        {personResults.map((res) => {
          const { person, finalShare, sharePercentageOfTotal, sharePercentageOfIncome, remainingBudget, voluntaryBonusAmount, voluntaryReliefAmount } = res;

          return (
            <div
              key={person.id}
              className="person-result-card-compact"
              style={{ borderLeftColor: person.color }}
            >
              <div className="res-compact-header">
                <div className="res-name-group">
                  <div className="res-avatar-compact" style={{ backgroundColor: person.color }}>
                    {person.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="res-person-name">{person.name}</h3>
                    <span className="res-income-subtitle">
                      Netto: {formatCurrency(person.netIncome)}
                    </span>
                  </div>
                </div>

                <div className="res-percentage-tag-compact" style={{ backgroundColor: `${person.color}18`, color: person.color }}>
                  {formatPercent(sharePercentageOfTotal)} Anteil
                </div>
              </div>

              {/* Haupt-Beteiligungsbetrag */}
              <div className="res-share-row">
                <div>
                  <span className="res-share-mini-label">Faire Monatsbeteiligung:</span>
                  <div className="res-share-amount-compact" style={{ color: person.color }}>
                    {formatCurrency(finalShare)}
                  </div>
                </div>
                <div className="res-burden-box">
                  <span className="res-burden-label">Belastung vom Netto:</span>
                  <strong className="res-burden-val">{formatPercent(sharePercentageOfIncome)}</strong>
                </div>
              </div>

              {/* Bonus / Entlastungs-Hinweise dezent */}
              {voluntaryBonusAmount > 0 && (
                <div className="res-bonus-badge-compact positive">
                  <Icon icon="solar:heart-bold" width="13" height="13" />
                  <span>+{person.voluntaryBonusPercent}% Kulanz-Aufschlag (+{formatCurrency(voluntaryBonusAmount)})</span>
                </div>
              )}
              {voluntaryReliefAmount > 0 && (
                <div className="res-bonus-badge-compact relief">
                  <Icon icon="solar:gift-bold" width="13" height="13" />
                  <span>Entlastung durch Partner: -{formatCurrency(voluntaryReliefAmount)}</span>
                </div>
              )}

              {/* Freies Taschengeld kompakt */}
              <div className="res-pocket-compact">
                <div className="res-pocket-header">
                  <span className="res-pocket-label">Freies Restbudget („Taschengeld“):</span>
                  <strong className="res-pocket-amount-compact text-success">
                    {formatCurrency(remainingBudget)}
                  </strong>
                </div>
                <div className="pocket-ratio-bar-compact">
                  <div
                    className="pocket-ratio-fill bg-success"
                    style={{
                      width: `${person.netIncome > 0 ? Math.max(0, Math.min(100, (remainingBudget / person.netIncome) * 100)) : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

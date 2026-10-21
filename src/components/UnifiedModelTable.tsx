import React from 'react';
import { Icon } from '@iconify/react';
import type { CalculationResult, Expense, Person, SplitModel } from '../types';
import { calculateSplit, formatCurrency, formatPercent } from '../utils/calculations';
import { SPLIT_METHOD_ICONS, SPLIT_MODEL_LABELS } from '../utils/splitModels';
import { ModelOverrideNote } from './ModelOverrideNote';

interface UnifiedModelTableProps {
  persons: Person[];
  expenses: Expense[];
  activeModel: SplitModel;
  onChangeModel: (model: SplitModel) => void;
}

export const UnifiedModelTable: React.FC<UnifiedModelTableProps> = ({
  persons,
  expenses,
  activeModel,
  onChangeModel,
}) => {
  // All four models side by side: the configured plan, and one method applied to all positions
  const results: Record<SplitModel, CalculationResult> = {
    configured: calculateSplit(persons, expenses, 'configured'),
    all_proportional: calculateSplit(persons, expenses, 'all_proportional'),
    all_equal: calculateSplit(persons, expenses, 'all_equal'),
    all_equal_pocket: calculateSplit(persons, expenses, 'all_equal_pocket'),
  };

  const { totalIncome, totalExpenses } = results.configured;
  const householdExpenseRatio = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : 0;

  // Aktives Ergebnis für den visuellen Balken
  const currentRes = results[activeModel];

  const models: { id: SplitModel; title: string; subtitle: string; icon: string; badge?: string }[] = [
    {
      id: 'configured',
      title: SPLIT_MODEL_LABELS.configured,
      subtitle: 'Wie bei den Fixkosten eingestellt',
      icon: 'solar:settings-bold',
    },
    {
      id: 'all_proportional',
      title: SPLIT_MODEL_LABELS.all_proportional,
      subtitle: 'Für alle Posten',
      icon: SPLIT_METHOD_ICONS.proportional,
      badge: 'Empfohlen',
    },
    {
      id: 'all_equal',
      title: SPLIT_MODEL_LABELS.all_equal,
      subtitle: 'Für alle Posten',
      icon: SPLIT_METHOD_ICONS.equal,
    },
    {
      id: 'all_equal_pocket',
      title: SPLIT_MODEL_LABELS.all_equal_pocket,
      subtitle: 'Für alle Posten',
      icon: SPLIT_METHOD_ICONS.equal_pocket,
    },
  ];
  const activeTitle = SPLIT_MODEL_LABELS[activeModel];

  return (
    <div className="unified-table-section card highlight-card">
      {/* Header mit Titel & KPI-Leiste */}
      <div className="unified-header">
        <div className="section-title-wrap">
          <Icon icon="solar:chart-2-bold-duotone" width="20" height="20" className="text-primary" />
          <h2 className="section-title">Ergebnis & Modellvergleich</h2>
        </div>
        <span className="section-hint">Klicke auf eine Spalte, um sie für Überweisungen und Details zu aktivieren</span>
      </div>

      {/* Kompakte KPI-Leiste mit durchgehenden Spaltentrennern */}
      <div className="kpi-compact-strip">
        <div className="kpi-compact-item">
          <span className="kpi-mini-label">Gemeinsames Netto</span>
          <span className="kpi-compact-val">{formatCurrency(totalIncome)}</span>
        </div>
        <div className="kpi-compact-item">
          <span className="kpi-mini-label">Monatliche Fixkosten</span>
          <span className="kpi-compact-val text-primary">{formatCurrency(totalExpenses)}</span>
        </div>
        <div className="kpi-compact-item">
          <span className="kpi-mini-label">Fixkostenquote</span>
          <span className="kpi-compact-val text-warning">{formatPercent(householdExpenseRatio)}</span>
        </div>
      </div>

      {/* Interaktive Tabelle aller 4 Modelle nebeneinander */}
      <div className="unified-table-wrap">
        <table className="unified-comparison-table">
          <thead>
            <tr>
              <th className="col-person-th">Person & Netto</th>
              {models.map((m) => {
                const isActive = activeModel === m.id;
                return (
                  <th
                    key={m.id}
                    className={`col-model-th ${m.id === 'all_proportional' ? 'col-group-start' : ''} ${isActive ? 'active-col' : ''}`}
                    onClick={() => onChangeModel(m.id)}
                    title={`Klicken um "${m.title}" (${m.subtitle}) zu aktivieren`}
                  >
                    <div className="th-top-row">
                      <div className="th-title-group">
                        <Icon icon={m.icon} width="16" height="16" />
                        <span className="th-model-name">{m.title}</span>
                      </div>
                      {m.badge && <span className="th-badge-rec">{m.badge}</span>}
                    </div>
                    <div className="th-model-sub">{m.subtitle}</div>

                    <div className="th-action-pill">
                      {isActive ? (
                        <span className="pill-active">
                          <Icon icon="solar:check-circle-bold" width="13" height="13" />
                          <span>Aktiv</span>
                        </span>
                      ) : (
                        <span className="pill-select">Auswählen</span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {persons.map((person) => {
              const modelResults = models.map((m) => ({
                modelId: m.id,
                res: results[m.id].personResults.find((r) => r.person.id === person.id),
              }));

              return (
                <tr key={person.id}>
                  {/* Person Spalte */}
                  <td className="col-person-td">
                    <div className="person-table-cell">
                      <span className="cell-avatar-dot" style={{ backgroundColor: person.color }} />
                      <div>
                        <strong className="cell-person-name">{person.name}</strong>
                        <div className="cell-person-income">
                          Netto: {formatCurrency(person.netIncome)}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* 4 Modell Spalten */}
                  {modelResults.map(({ modelId, res }) => {
                    const isActive = activeModel === modelId;
                    const finalShare = res?.finalShare || 0;
                    const totalPct = res?.sharePercentageOfTotal || 0;
                    const incomePct = res?.sharePercentageOfIncome || 0;
                    const remaining = res?.remainingBudget || 0;
                    const bonusAmount = res?.voluntaryBonusAmount || 0;

                    return (
                      <td
                        key={modelId}
                        className={`col-model-td ${modelId === 'all_proportional' ? 'col-group-start' : ''} ${isActive ? 'active-col' : ''}`}
                        onClick={() => onChangeModel(modelId)}
                      >
                        <div className="cell-share-row">
                          <span className="cell-share-val" style={{ color: isActive ? person.color : 'inherit' }}>
                            {formatCurrency(finalShare)}
                          </span>
                          <span className="cell-share-badge" title="Anteil an den gesamten Fixkosten">
                            {formatPercent(totalPct)}
                          </span>
                        </div>
                        <div className="cell-burden-val">
                          <strong>{formatPercent(incomePct)}</strong> vom Netto
                        </div>
                        <div className="cell-pocket-val text-success">
                          Rest: <strong>{formatCurrency(remaining)}</strong>
                        </div>
                        {bonusAmount > 0 && (
                          <div className="cell-bonus-hint">
                            +{person.voluntaryBonusPercent}% Kulanz
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ModelOverrideNote model={activeModel} onChangeModel={onChangeModel} />

      {/* Visueller Verteilungsbalken des aktiven Modells */}
      <div className="split-visualizer-box-compact">
        <div className="split-visualizer-header">
          <span className="split-visualizer-title">
            Aufteilung im aktiven Modell ({activeTitle}):
          </span>
          <div className="split-visualizer-legend">
            {currentRes.personResults.map((r) => (
              <div key={r.person.id} className="legend-item">
                <span className="legend-color-dot" style={{ backgroundColor: r.person.color }} />
                <span className="legend-name">{r.person.name}:</span>
                <strong className="legend-percent">{formatPercent(r.sharePercentageOfTotal)}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="split-bar-track-compact">
          {currentRes.personResults.map((r) => (
            <div
              key={r.person.id}
              className="split-bar-segment"
              style={{
                width: `${Math.max(0, r.sharePercentageOfTotal)}%`,
                backgroundColor: r.person.color,
              }}
              title={`${r.person.name}: ${formatCurrency(r.finalShare)} (${formatPercent(r.sharePercentageOfTotal)})`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

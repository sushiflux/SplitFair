import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import type { CalculationResult } from '../types';
import { formatCurrency, formatPercent } from '../utils/calculations';
import { getPositionSplitLabel } from '../utils/splitModels';

interface SmartBreakdownHubProps {
  calculation: CalculationResult;
  onNavigateToEdit?: () => void;
}

type ViewMode = 'split' | 'positions' | 'categories' | 'budget';

function computeCategoryDonutSegments(categories: CalculationResult['categorySummaries'], circumference: number) {
  let cumulative = 0;
  return categories.map((cat) => {
    const strokeDasharray = `${(cat.percent / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((cumulative / 100) * circumference);
    cumulative += cat.percent;
    return {
      ...cat,
      strokeDasharray,
      strokeDashoffset,
    };
  });
}

export const SmartBreakdownHub: React.FC<SmartBreakdownHubProps> = ({
  calculation,
  onNavigateToEdit,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { totalExpenses, positionBreakdowns, categorySummaries, personResults, model } = calculation;

  // Donut SVG Koordinaten für Kategorien
  const radius = 54;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = computeCategoryDonutSegments(categorySummaries, circumference);

  // 1. Posten-Ansicht mit gestapelten Balken
  const renderPositionsView = (isCompact = false) => (
    <div className={`hub-positions-view ${isCompact ? 'compact-mode' : ''}`}>
      <div className="positions-compact-list scrollable-inner">
        {positionBreakdowns.map((b) => {
          const { expense, shares, isPaidFromJoint, payerName } = b;
          const isExclusive = expense.splitType === 'exclusive';
          const participantNames = (expense.participantIds ?? [])
            .map((id) => shares.find((s) => s.personId === id)?.personName)
            .filter((name): name is string => Boolean(name));
          const splitInfo = getPositionSplitLabel(expense, model, participantNames);
          const bonusShares = shares.filter((s) => s.voluntaryAdjustment !== 0);

          return (
            <div key={expense.id} className="hub-pos-row">
              <div className="hub-pos-left">
                <div className="hub-pos-icon">
                  <Icon icon={expense.icon || 'solar:bill-list-bold-duotone'} width="18" height="18" />
                </div>
                <div className="hub-pos-info">
                  <div className="hub-pos-title-wrap">
                    <span className="hub-pos-title">{expense.title}</span>
                    <span className={`hub-payer-tag ${isPaidFromJoint ? 'joint' : 'private'}`}>
                      {isPaidFromJoint ? '🏦 Gemeinschaftskonto' : `👤 ${payerName}`}
                    </span>
                    {isExclusive && <span className="hub-exclusive-tag">100% Alleinzahler</span>}
                    {splitInfo && (
                      <span className="hub-split-tag" title="So wird dieser Posten aufgeteilt">
                        <Icon icon={splitInfo.icon} width="12" height="12" />
                        {splitInfo.label}
                      </span>
                    )}
                    {bonusShares.length > 0 && (
                      <span
                        className="hub-split-tag"
                        title={`Kulanz in diesem Posten: ${bonusShares
                          .map((s) => `${s.personName} ${s.voluntaryAdjustment > 0 ? '+' : '−'}${formatCurrency(Math.abs(s.voluntaryAdjustment))}`)
                          .join(' · ')}`}
                      >
                        <Icon icon="solar:heart-bold" width="12" height="12" className="text-warning" />
                        inkl. Kulanz
                      </span>
                    )}
                  </div>
                  {/* Gestapelter Mini-Splitbalken */}
                  <div className="hub-stacked-bar">
                    {shares.map((s) => (
                      <div
                        key={s.personId}
                        className="hub-stacked-seg"
                        style={{
                          width: `${Math.max(0, s.percent)}%`,
                          backgroundColor: s.color,
                        }}
                        title={`${s.personName}: ${formatCurrency(s.amount)} (${formatPercent(s.percent)})`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="hub-pos-right">
                <strong className="hub-pos-total">{formatCurrency(expense.amount)}</strong>
                <div className="hub-pos-shares-inline">
                  {shares.map((s) => (
                    <span key={s.personId} className="hub-share-inline-item">
                      <span className="hub-share-dot" style={{ backgroundColor: s.color }} />
                      <span className="hub-share-name">{s.personName}:</span>
                      <strong style={{ '--person-color': s.color } as React.CSSProperties}>{formatCurrency(s.amount)}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hub-footer-row">
        <span className="hub-footer-hint">
          Fixkosten gesamt: <strong className="text-primary">{formatCurrency(totalExpenses)} / Monat</strong>
        </span>
        {onNavigateToEdit && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onNavigateToEdit}>
            <Icon icon="solar:pen-new-square-bold" width="14" height="14" />
            <span>Posten bearbeiten</span>
          </button>
        )}
      </div>
    </div>
  );

  // 2. Kategorien-Ansicht mit Donut
  const renderCategoriesView = () => (
    <div className="hub-categories-view">
      <div className="hub-donut-layout">
        {/* SVG Ring */}
        <div className="hub-donut-box">
          <svg viewBox="0 0 140 140" width="130" height="130">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="transparent"
              stroke="var(--bg-elevated)"
              strokeWidth={strokeWidth}
            />
            {donutSegments.map((seg, idx) => (
              <circle
                key={`${seg.name}-${idx}`}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                transform="rotate(-90 70 70)"
                className="hub-donut-seg"
                onClick={() => setSelectedCategory(selectedCategory === seg.category ? null : seg.category)}
              >
                <title>{`${seg.name}: ${formatCurrency(seg.amount)} (${formatPercent(seg.percent)})`}</title>
              </circle>
            ))}
          </svg>
          <div className="hub-donut-center">
            <span className="hub-donut-sub">Fixkosten</span>
            <strong className="hub-donut-val">{formatCurrency(totalExpenses)}</strong>
          </div>
        </div>

        {/* Kategorien-Liste mit Personen-Aufschlüsselung */}
        <div className="hub-cat-breakdown-list scrollable-inner-cat">
          {categorySummaries.map((cat) => {
            const catExpenses = positionBreakdowns.filter((b) => b.expense.category === cat.category);

            return (
              <div key={cat.category} className="hub-cat-card">
                <div className="hub-cat-header">
                  <div className="hub-cat-name-wrap">
                    <span className="hub-cat-dot" style={{ backgroundColor: cat.color }} />
                    <strong className="hub-cat-title">{cat.name}</strong>
                  </div>
                  <div className="hub-cat-amount-wrap">
                    <strong className="hub-cat-amount">{formatCurrency(cat.amount)}</strong>
                    <span className="hub-cat-pct">({formatPercent(cat.percent)})</span>
                  </div>
                </div>

                <div className="hub-cat-person-shares">
                  {personResults.map((pRes) => {
                    const personCatAmount = catExpenses.reduce((sum, b) => {
                      const s = b.shares.find((sh) => sh.personId === pRes.person.id);
                      return sum + (s?.amount || 0);
                    }, 0);
                    const personCatPct = cat.amount > 0 ? (personCatAmount / cat.amount) * 100 : 0;

                    return (
                      <div key={pRes.person.id} className="hub-cat-p-item">
                        <span className="hub-cat-p-name" style={{ '--person-color': pRes.person.color } as React.CSSProperties}>
                          {pRes.person.name}:
                        </span>
                        <span className="hub-cat-p-val">
                          {formatCurrency(personCatAmount)} ({formatPercent(personCatPct)})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // 3. Budget-Ansicht mit Taschengeldbalken
  const renderBudgetView = () => (
    <div className="hub-budget-view">
      <div className="hub-budget-grid">
        {personResults.map((res) => {
          const { person, finalShare, sharePercentageOfIncome, remainingBudget, voluntaryBonusAmount, voluntaryReliefAmount } = res;
          const expensePct = Math.min(100, Math.max(0, sharePercentageOfIncome));
          const pocketPct = Math.max(0, 100 - expensePct);

          return (
            <div key={person.id} className="hub-budget-card" style={{ borderLeftColor: person.color }}>
              <div className="hub-budget-top">
                <div>
                  <strong className="hub-budget-name">{person.name}</strong>
                  <span className="hub-budget-income">Netto: {formatCurrency(person.netIncome)}</span>
                </div>
                <span className="badge badge-primary">{formatPercent(sharePercentageOfIncome)} Fixkosten</span>
              </div>

              {/* Horizontaler Balken: Fixkostenanteil vs. Freies Geld */}
              <div className="hub-budget-track">
                <div
                  className="hub-budget-fill-expense"
                  style={{ width: `${expensePct}%`, backgroundColor: person.color }}
                  title={`Fixkosten: ${formatCurrency(finalShare)}`}
                />
                <div
                  className="hub-budget-fill-pocket bg-success"
                  style={{ width: `${pocketPct}%` }}
                  title={`Freies Taschengeld: ${formatCurrency(remainingBudget)}`}
                />
              </div>

              <div className="hub-budget-legend-row">
                <div className="hub-b-stat">
                  <span className="hub-b-stat-label">
                    <span className="hub-b-dot" style={{ backgroundColor: person.color }} />
                    Fixkosten
                  </span>
                  <strong className="hub-b-stat-value">{formatCurrency(finalShare)}</strong>
                </div>
                <div className="hub-b-stat hub-b-stat-end">
                  <span className="hub-b-stat-label">
                    <span className="hub-b-dot bg-success" />
                    Freies Taschengeld
                  </span>
                  <strong className={`hub-b-stat-value ${remainingBudget < 0 ? 'text-danger' : 'text-success'}`}>
                    {formatCurrency(remainingBudget)}
                  </strong>
                </div>
              </div>

              {(voluntaryBonusAmount > 0 || voluntaryReliefAmount > 0) && (
                <div className="hub-b-note">
                  <Icon icon="solar:heart-bold" width="13" height="13" className="text-warning" />
                  <span>
                    {voluntaryBonusAmount > 0 && (
                      <>Kulanz: übernimmt zusätzlich <strong>+{formatCurrency(voluntaryBonusAmount)}</strong></>
                    )}
                    {voluntaryReliefAmount > 0 && (
                      <>Entlastet durch Kulanz: <strong>−{formatCurrency(voluntaryReliefAmount)}</strong></>
                    )}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="smart-hub-card card">
      {/* Header mit Titel & View-Switcher */}
      <div className="hub-header">
        <div className="section-title-wrap">
          <Icon icon="solar:chart-square-bold-duotone" width="20" height="20" className="text-primary" />
          <h3 className="section-title">Detaillierte Aufteilung & Diagramme</h3>
        </div>

        <div className="hub-tabs-group">
          <button
            type="button"
            className={`hub-tab-btn ${viewMode === 'split' ? 'active' : ''}`}
            onClick={() => setViewMode('split')}
            title="Dashboard: Alles nebeneinander auf breitem Monitor"
          >
            <Icon icon="solar:widget-add-bold" width="15" height="15" />
            <span>Dashboard (Nebeneinander)</span>
          </button>
          <button
            type="button"
            className={`hub-tab-btn ${viewMode === 'positions' ? 'active' : ''}`}
            onClick={() => setViewMode('positions')}
            title="Balken pro Posten"
          >
            <Icon icon="solar:chart-2-bold" width="15" height="15" />
            <span>Positionen</span>
          </button>
          <button
            type="button"
            className={`hub-tab-btn ${viewMode === 'categories' ? 'active' : ''}`}
            onClick={() => setViewMode('categories')}
            title="Kategorien & Ringdiagramm"
          >
            <Icon icon="solar:pie-chart-2-bold" width="15" height="15" />
            <span>Kategorien (Ring)</span>
          </button>
          <button
            type="button"
            className={`hub-tab-btn ${viewMode === 'budget' ? 'active' : ''}`}
            onClick={() => setViewMode('budget')}
            title="Budget- & Taschengeldbalken"
          >
            <Icon icon="solar:wallet-money-bold" width="15" height="15" />
            <span>Budget</span>
          </button>
        </div>
      </div>

      {/* View Container mit stabiler Höhe (kein Maus- oder Scroll-Springen mehr!) */}
      <div className="hub-content-container">
        {viewMode === 'split' && (
          <div className="hub-split-dashboard-grid">
            <div className="hub-split-left-pane">
              <div className="pane-sub-header">
                <span className="pane-sub-title">Posten & Verteilung ({positionBreakdowns.length})</span>
                <span className="pane-sub-badge">Gestapelte Farbanteile</span>
              </div>
              {renderPositionsView(true)}
            </div>

            <div className="hub-split-right-pane">
              <div className="pane-sub-header">
                <span className="pane-sub-title">Kategorien & Ringdiagramm</span>
              </div>
              {renderCategoriesView()}

              <div className="pane-sub-header" style={{ marginTop: '0.85rem' }}>
                <span className="pane-sub-title">Budget & Taschengeld</span>
              </div>
              {renderBudgetView()}
            </div>
          </div>
        )}

        {viewMode === 'positions' && renderPositionsView(false)}
        {viewMode === 'categories' && renderCategoriesView()}
        {viewMode === 'budget' && renderBudgetView()}
      </div>
    </div>
  );
};

export default SmartBreakdownHub;

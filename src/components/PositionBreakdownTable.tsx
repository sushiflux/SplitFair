import React from 'react';
import { Icon } from '@iconify/react';
import type { ExpensePositionBreakdown } from '../types';
import { formatCurrency, formatPercent } from '../utils/calculations';

interface PositionBreakdownTableProps {
  breakdowns: ExpensePositionBreakdown[];
  totalExpenses: number;
  onNavigateToEdit?: () => void;
}

export const PositionBreakdownTable: React.FC<PositionBreakdownTableProps> = ({
  breakdowns,
  totalExpenses,
  onNavigateToEdit,
}) => {
  return (
    <div className="position-breakdown-card card">
      <div className="section-header">
        <div className="section-title-wrap">
          <Icon icon="solar:list-check-bold-duotone" width="22" height="22" className="text-primary" />
          <h3 className="section-title">Aufteilung pro einzelner Position ({breakdowns.length} Posten)</h3>
        </div>
        {onNavigateToEdit && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onNavigateToEdit}
            title="Posten bearbeiten"
          >
            <Icon icon="solar:pen-new-square-bold-duotone" width="16" height="16" />
            <span>Posten anpassen</span>
          </button>
        )}
      </div>

      <p className="section-description">
        Hier siehst du für jeden einzelnen Posten auf den Cent genau, wer welchen Betrag dazu beiträgt und von welchem Konto der Betrag abgebucht wird.
      </p>

      <div className="positions-list">
        {breakdowns.map((b) => {
          const { expense, shares, isPaidFromJoint, payerName } = b;
          const isExclusive = expense.splitType === 'exclusive';

          return (
            <div key={expense.id} className="position-item-card">
              {/* Kopfzeile der Position */}
              <div className="position-header-row">
                <div className="position-info-left">
                  <div className="position-icon-wrap">
                    <Icon icon={expense.icon || 'solar:bill-list-bold-duotone'} width="20" height="20" />
                  </div>
                  <div>
                    <h4 className="position-title">{expense.title}</h4>
                    <div className="position-payer-meta">
                      <span className={`payer-badge ${isPaidFromJoint ? 'joint' : 'private'}`}>
                        <Icon icon={isPaidFromJoint ? 'solar:buildings-bold' : 'solar:user-bold'} width="13" height="13" />
                        <span>Abbuchung: {payerName}</span>
                      </span>
                      {isExclusive && (
                        <span className="badge badge-warning">100% Alleinzahler</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="position-amount-wrap">
                  <span className="position-total-amount">{formatCurrency(expense.amount)}</span>
                  <span className="position-total-sub">monatlich</span>
                </div>
              </div>

              {/* Visueller Mini-Splitbalken */}
              <div className="position-mini-bar">
                {shares.map((s) => (
                  <div
                    key={s.personId}
                    className="mini-bar-seg"
                    style={{
                      width: `${Math.max(0, s.percent)}%`,
                      backgroundColor: s.color,
                    }}
                    title={`${s.personName}: ${formatCurrency(s.amount)} (${formatPercent(s.percent)})`}
                  />
                ))}
              </div>

              {/* Anteile der Personen nebeneinander */}
              <div className="position-shares-row">
                {shares.map((s) => (
                  <div key={s.personId} className="person-share-col">
                    <div className="person-share-name-group">
                      <span className="share-color-dot" style={{ backgroundColor: s.color }} />
                      <span className="share-person-name">{s.personName}:</span>
                    </div>
                    <div className="share-numbers">
                      <strong className="share-amount" style={{ color: s.color }}>
                        {formatCurrency(s.amount)}
                      </strong>
                      <span className="share-percent">({formatPercent(s.percent)})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="positions-footer-summary">
        <span>Gesamtsumme aller Positionen:</span>
        <strong className="footer-total-val text-primary">{formatCurrency(totalExpenses)} / Monat</strong>
      </div>
    </div>
  );
};

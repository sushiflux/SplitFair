import React from 'react';
import { Icon } from '@iconify/react';
import type { Expense, Person } from '../types';
import { formatCurrency } from '../utils/calculations';

interface CompactExpenseSummaryProps {
  expenses: Expense[];
  persons: Person[];
  totalExpenses: number;
  onNavigateToEdit: () => void;
}

export const CompactExpenseSummary: React.FC<CompactExpenseSummaryProps> = ({
  expenses,
  persons,
  totalExpenses,
  onNavigateToEdit,
}) => {
  return (
    <div className="compact-expense-section card">
      <div className="section-header">
        <div className="section-title-wrap">
          <Icon icon="solar:checklist-minimalistic-bold-duotone" width="24" height="24" className="section-icon text-primary" />
          <h2 className="section-title">Enthaltene Fixkosten ({expenses.length})</h2>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onNavigateToEdit}
          title="Fixkosten & Personen auf der Einstellungsseite bearbeiten"
        >
          <Icon icon="solar:pen-new-square-bold-duotone" width="16" height="16" />
          <span>Kosten & Personen bearbeiten</span>
        </button>
      </div>

      <p className="section-description">
        Diese monatlichen Ausgaben fließen in die Berechnung ein. Neue Posten hinzufügen oder Beträge ändern kannst du auf der Bearbeitungsseite.
      </p>

      <div className="compact-expenses-grid">
        {expenses.map((expense) => {
          const payer = persons.find((p) => p.id === expense.paidByPersonId) || persons[0];
          const isExclusive = expense.splitType === 'exclusive';
          const exclusivePayer = isExclusive
            ? persons.find((p) => p.id === expense.exclusivePayerId)
            : null;

          return (
            <div key={expense.id} className="compact-expense-item">
              <div className="compact-item-left">
                <div className="compact-item-icon">
                  <Icon icon={expense.icon || 'solar:bill-list-bold-duotone'} width="20" height="20" />
                </div>
                <div className="compact-item-info">
                  <span className="compact-item-title">{expense.title}</span>
                  <div className="compact-item-meta">
                    <span>Vom Konto von: <strong>{payer?.name || 'Unbekannt'}</strong></span>
                    {isExclusive && (
                      <span className="compact-exclusive-tag">
                        100% {exclusivePayer?.name || 'Partner'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="compact-item-amount">
                {formatCurrency(expense.amount)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="compact-footer-bar">
        <div className="compact-total-label">
          <span>Monatliche Fixkosten gesamt:</span>
          <strong className="compact-total-value text-primary">{formatCurrency(totalExpenses)}</strong>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onNavigateToEdit}
        >
          <Icon icon="solar:settings-minimalistic-bold-duotone" width="18" height="18" />
          <span>Einstellungen & Posten öffnen ➔</span>
        </button>
      </div>
    </div>
  );
};

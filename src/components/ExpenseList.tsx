import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import type { Expense, ExpenseCategory, ExpenseSplitType, IconSetId, Person } from '../types';
import { EXPENSE_TEMPLATES, type ExpenseQuickTemplate } from '../utils/presets';
import { formatCurrency } from '../utils/calculations';
import { IconPickerModal } from './IconPickerModal';
import { AVAILABLE_ICON_SETS, convertIconToSet } from '../utils/iconSets';

interface ExpenseListProps {
  expenses: Expense[];
  persons: Person[];
  totalExpenses: number;
  activeIconSet?: IconSetId;
  onUpdateAllExpensesSet?: (setId: IconSetId) => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onUpdateExpense: (id: string, updates: Partial<Expense>) => void;
  onRemoveExpense: (id: string) => void;
  onDone?: () => void;
}

function guessExpenseMeta(title: string): { category: ExpenseCategory; icon: string } {
  const t = title.toLowerCase();
  if (t.includes('miet') || t.includes('nebenkosten') || t.includes('wohnung')) {
    return { category: 'wohnen', icon: 'solar:home-2-bold-duotone' };
  }
  if (t.includes('strom') || t.includes('gas') || t.includes('heiz') || t.includes('energie') || t.includes('wasser')) {
    return { category: 'energie', icon: 'solar:bolt-bold-duotone' };
  }
  if (t.includes('internet') || t.includes('wlan') || t.includes('dsl') || t.includes('kabel') || t.includes('telefon') || t.includes('handy') || t.includes('mobil')) {
    return { category: 'internet', icon: 'solar:wi-fi-router-bold-duotone' };
  }
  if (t.includes('lebensmittel') || t.includes('einkauf') || t.includes('essen') || t.includes('supermarkt') || t.includes('drogerie')) {
    return { category: 'haushalt', icon: 'solar:cart-large-2-bold-duotone' };
  }
  if (t.includes('netflix') || t.includes('spotify') || t.includes('disney') || t.includes('abo') || t.includes('prime') || t.includes('stream') || t.includes('youtube') || t.includes('apple') || t.includes('fitness') || t.includes('gym')) {
    return { category: 'abos', icon: 'solar:play-circle-bold-duotone' };
  }
  if (t.includes('versicher') || t.includes('haftpflicht') || t.includes('hausrat') || t.includes('rechtsschutz')) {
    return { category: 'versicherung', icon: 'solar:shield-check-bold-duotone' };
  }
  if (t.includes('gez') || t.includes('rundfunk') || t.includes('beitrag')) {
    return { category: 'internet', icon: 'solar:monitor-bold-duotone' };
  }
  return { category: 'sonstiges', icon: 'solar:bill-list-bold-duotone' };
}

export const ExpenseList: React.FC<ExpenseListProps> = ({
  expenses,
  persons,
  totalExpenses,
  activeIconSet = 'solar',
  onUpdateAllExpensesSet,
  onAddExpense,
  onUpdateExpense,
  onRemoveExpense,
  onDone,
}) => {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickAmount, setQuickAmount] = useState<number | ''>('');
  const [editingExpenseForIcon, setEditingExpenseForIcon] = useState<Expense | null>(null);

  const handleAddTemplate = (template: ExpenseQuickTemplate) => {
    onAddExpense({
      title: template.title,
      amount: template.defaultAmount,
      category: template.category,
      icon: convertIconToSet(template.icon, activeIconSet),
      paidByPersonId: 'joint_account',
      splitType: 'default',
    });
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || typeof quickAmount !== 'number' || quickAmount <= 0) return;

    const meta = guessExpenseMeta(quickTitle);

    onAddExpense({
      title: quickTitle.trim(),
      amount: quickAmount,
      category: meta.category,
      icon: convertIconToSet(meta.icon, activeIconSet),
      paidByPersonId: 'joint_account',
      splitType: 'default',
    });

    setQuickTitle('');
    setQuickAmount('');
  };

  return (
    <div className="expense-list-section card">
      {/* Header mit Titel & Summenbadge */}
      <div className="section-header">
        <div className="section-title-wrap">
          <Icon icon="solar:bill-list-bold-duotone" width="20" height="20" className="text-primary" />
          <h3 className="section-title">Monatliche Fixkosten ({expenses.length})</h3>
        </div>
        <div className="header-meta-actions">
          {onUpdateAllExpensesSet && (
            <div className="icon-set-picker-wrap">
              <span className="icon-set-mini-label">Icon-Set:</span>
              <select
                value={activeIconSet}
                onChange={(e) => onUpdateAllExpensesSet(e.target.value as IconSetId)}
                className="icon-set-dropdown-mini"
                title="Icon-Stil für den gesamten Haushalt einheitlich festlegen (nie gemischte Sets!)"
              >
                {AVAILABLE_ICON_SETS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <span className="badge badge-primary">
            Summe: {formatCurrency(totalExpenses)} / Monat
          </span>
        </div>
      </div>

      {/* Schnell-Vorlagen Leiste: Dropdown + Top 4 Wrap-Chips (Kein horizontales Scrollen!) */}
      <div className="preset-selector-row">
        <div className="preset-dropdown-wrap">
          <Icon icon="solar:bolt-bold-duotone" width="16" height="16" className="text-warning" />
          <select
            value=""
            onChange={(e) => {
              const tmpl = EXPENSE_TEMPLATES.find((t) => t.title === e.target.value);
              if (tmpl) handleAddTemplate(tmpl);
            }}
            className="preset-select-dropdown"
          >
            <option value="" disabled>
              Schnellvorlage auswählen...
            </option>
            {EXPENSE_TEMPLATES.map((tmpl) => (
              <option key={tmpl.title} value={tmpl.title}>
                + {tmpl.title} ({formatCurrency(tmpl.defaultAmount)})
              </option>
            ))}
          </select>
        </div>

        {/* Die 4 häufigsten Vorlagen direkt klickbar – sauber umbrechend ohne Scrollen */}
        <div className="preset-quick-chips">
          {EXPENSE_TEMPLATES.slice(0, 4).map((tmpl) => (
            <button
              key={tmpl.title}
              type="button"
              className="preset-chip-btn-mini"
              onClick={() => handleAddTemplate(tmpl)}
              title={`${tmpl.title} (+${formatCurrency(tmpl.defaultAmount)}) hinzufügen`}
            >
              <Icon icon={convertIconToSet(tmpl.icon, activeIconSet)} width="13" height="13" />
              <span>{tmpl.title}</span>
              <span className="chip-plus">+</span>
            </button>
          ))}
        </div>
      </div>

      {/* Schlanker Inline-Hinzufügen Balken (Kein klobiges Formular mehr!) */}
      <form onSubmit={handleQuickAdd} className="expense-inline-add-bar">
        <div className="add-field-title">
          <Icon icon="solar:add-circle-bold" width="16" height="16" className="text-primary" />
          <input
            type="text"
            placeholder="Neuen Posten hinzufügen (z. B. Fitness, GEZ, Spotify...)"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            className="inline-add-input"
          />
        </div>
        <div className="add-field-amount">
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={quickAmount}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setQuickAmount(isNaN(val) ? '' : val);
            }}
            className="inline-add-amount"
          />
          <span className="add-currency-label">€</span>
        </div>
        <button
          type="submit"
          className="btn btn-primary btn-sm inline-add-btn"
          disabled={!quickTitle.trim() || !quickAmount || Number(quickAmount) <= 0}
        >
          <Icon icon="solar:check-circle-bold" width="14" height="14" />
          <span>Hinzufügen</span>
        </button>
      </form>

      {/* Liste der Fixkosten – Schlank & Kompakt */}
      <div className="expenses-items-list-compact">
        {expenses.length === 0 ? (
          <div className="empty-expenses-hint">
            <Icon icon="solar:bill-cross-bold-duotone" width="32" height="32" className="text-muted" />
            <p>Noch keine Fixkosten erfasst. Wähle eine Vorlage oder tippe oben einen Posten ein.</p>
          </div>
        ) : (
          expenses.map((expense) => (
            <div key={expense.id} className="expense-row-card-compact">
              {/* Icon & Titel */}
              <div className="expense-compact-title-col">
                <button
                  type="button"
                  className="expense-icon-picker-trigger"
                  onClick={() => setEditingExpenseForIcon(expense)}
                  title={`Icon & Farbe für "${expense.title}" anpassen`}
                  style={{
                    color: expense.color || 'var(--primary)',
                    backgroundColor: expense.color ? `${expense.color}18` : undefined,
                    borderColor: expense.color ? `${expense.color}40` : undefined,
                  }}
                >
                  <Icon icon={expense.icon || 'solar:bill-list-bold-duotone'} width="18" height="18" />
                </button>
                <input
                  type="text"
                  className="expense-title-input-compact"
                  value={expense.title}
                  onChange={(e) => onUpdateExpense(expense.id, { title: e.target.value })}
                  placeholder="Bezeichnung"
                />
              </div>

              {/* Betrag */}
              <div className="expense-compact-amount-col">
                <div className="input-with-adornment mini">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-number"
                    value={expense.amount === 0 ? '' : expense.amount}
                    placeholder="0"
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      onUpdateExpense(expense.id, { amount: isNaN(val) ? 0 : val });
                    }}
                  />
                  <span className="input-adornment">€</span>
                </div>
              </div>

              {/* Abbuchung von (Gemeinschaftskonto vs. Privat) */}
              <div className="expense-compact-payer-col">
                <select
                  value={expense.paidByPersonId}
                  onChange={(e) => onUpdateExpense(expense.id, { paidByPersonId: e.target.value })}
                  className="select-payer-compact"
                  title="Von welchem Konto wird dieser Posten bezahlt/abgebucht?"
                >
                  <option value="joint_account">🏦 Gemeinschaftskonto</option>
                  {persons.map((p) => (
                    <option key={p.id} value={p.id}>
                      👤 {p.name} (Privat)
                    </option>
                  ))}
                </select>
              </div>

              {/* Aufteilungs-Regel (Fair, 50:50, 100% Alleinzahler) */}
              <div className="expense-compact-rule-col">
                <select
                  value={expense.splitType === 'exclusive' ? `exclusive:${expense.exclusivePayerId}` : expense.splitType}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith('exclusive:')) {
                      const personId = val.split(':')[1];
                      onUpdateExpense(expense.id, {
                        splitType: 'exclusive',
                        exclusivePayerId: personId,
                      });
                    } else {
                      onUpdateExpense(expense.id, {
                        splitType: val as ExpenseSplitType,
                        exclusivePayerId: undefined,
                      });
                    }
                  }}
                  className="select-rule-compact"
                  title="Aufteilungsregel für diesen Posten"
                >
                  <option value="default">⚖️ Fair nach Netto</option>
                  <option value="equal">½ 50:50 (Gleiche Teile)</option>
                  {persons.map((p) => (
                    <option key={`excl-${p.id}`} value={`exclusive:${p.id}`}>
                      👤 100% {p.name || 'Person'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Löschen */}
              <button
                type="button"
                className="btn btn-ghost btn-icon btn-sm btn-danger-hover"
                onClick={() => onRemoveExpense(expense.id)}
                title={`"${expense.title}" löschen`}
              >
                <Icon icon="solar:trash-bin-trash-bold" width="15" height="15" />
              </button>
            </div>
          ))
        )}
      </div>

      {onDone && (
        <div className="expenses-done-row">
          <button type="button" className="btn btn-primary" onClick={onDone}>
            <Icon icon="solar:check-circle-bold" width="16" height="16" />
            <span>Fertig – Zurück zur Auswertung ➔</span>
          </button>
        </div>
      )}

      {editingExpenseForIcon && (
        <IconPickerModal
          isOpen={true}
          onClose={() => setEditingExpenseForIcon(null)}
          currentIcon={editingExpenseForIcon.icon || 'solar:bill-list-bold-duotone'}
          currentColor={editingExpenseForIcon.color || '#3b82f6'}
          title={editingExpenseForIcon.title || 'Posten'}
          activeSet={activeIconSet}
          onApplySetToAll={onUpdateAllExpensesSet}
          onSelect={(icon, color) => {
            onUpdateExpense(editingExpenseForIcon.id, { icon, color });
            setEditingExpenseForIcon(null);
          }}
        />
      )}
    </div>
  );
};

export default ExpenseList;

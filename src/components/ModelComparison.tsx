import React from 'react';
import { Icon } from '@iconify/react';
import type { Expense, Person } from '../types';
import { calculateSplit, formatCurrency } from '../utils/calculations';

interface ModelComparisonProps {
  persons: Person[];
  expenses: Expense[];
}

export const ModelComparison: React.FC<ModelComparisonProps> = ({ persons, expenses }) => {
  const propResult = calculateSplit(persons, expenses, 'all_proportional');
  const equalResult = calculateSplit(persons, expenses, 'all_equal');
  const pocketResult = calculateSplit(persons, expenses, 'all_equal_pocket');

  return (
    <div className="comparison-section card">
      <div className="section-header">
        <div className="section-title-wrap">
          <Icon icon="solar:diploma-verified-bold-duotone" width="24" height="24" className="section-icon text-primary" />
          <h2 className="section-title">Modellvergleich: Alle 3 Methoden im Überblick</h2>
        </div>
        <span className="section-hint">Finde heraus, welches Modell am besten zu eurer Lebenssituation passt</span>
      </div>

      <div className="comparison-table-wrap">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Person & Nettoeinkommen</th>
              <th className="highlight-col">
                <div className="th-model-title">
                  <Icon icon="solar:scale-bold" width="16" height="16" />
                  <span>Proportional (Fair)</span>
                </div>
                <span className="th-model-desc">Gleiche prozentuale Belastung</span>
              </th>
              <th>
                <div className="th-model-title">
                  <Icon icon="solar:users-group-two-rounded-bold" width="16" height="16" />
                  <span>50:50 (Gleiche Teile)</span>
                </div>
                <span className="th-model-desc">Klassisch geteilt durch {persons.length}</span>
              </th>
              <th>
                <div className="th-model-title">
                  <Icon icon="solar:wallet-money-bold" width="16" height="16" />
                  <span>Gleiches Restbudget</span>
                </div>
                <span className="th-model-desc">Gleiches Taschengeld für beide</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {persons.map((p) => {
              const rProp = propResult.personResults.find((r) => r.person.id === p.id);
              const rEqual = equalResult.personResults.find((r) => r.person.id === p.id);
              const rPocket = pocketResult.personResults.find((r) => r.person.id === p.id);

              return (
                <tr key={p.id}>
                  <td className="person-col">
                    <div className="person-row-info">
                      <span className="table-color-dot" style={{ backgroundColor: p.color }} />
                      <div>
                        <strong>{p.name}</strong>
                        <div className="table-subincome">Netto: {formatCurrency(p.netIncome)}</div>
                      </div>
                    </div>
                  </td>

                  {/* Proportional */}
                  <td className="highlight-col">
                    <div className="comp-share-value">{formatCurrency(rProp?.finalShare || 0)}</div>
                    <div className="comp-pocket-value text-success">
                      Rest: {formatCurrency(rProp?.remainingBudget || 0)}
                    </div>
                  </td>

                  {/* Equal 50:50 */}
                  <td>
                    <div className="comp-share-value">{formatCurrency(rEqual?.finalShare || 0)}</div>
                    <div className="comp-pocket-value text-muted">
                      Rest: {formatCurrency(rEqual?.remainingBudget || 0)}
                    </div>
                  </td>

                  {/* Equal Pocket */}
                  <td>
                    <div className="comp-share-value">{formatCurrency(rPocket?.finalShare || 0)}</div>
                    <div className="comp-pocket-value text-muted">
                      Rest: {formatCurrency(rPocket?.remainingBudget || 0)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

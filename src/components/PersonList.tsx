import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import type { Person } from '../types';
import { COLOR_PALETTE } from '../utils/presets';
import { formatCurrency, formatPercent } from '../utils/calculations';

interface PersonListProps {
  persons: Person[];
  totalIncome: number;
  onUpdatePerson: (id: string, updates: Partial<Person>) => void;
  onAddPerson: () => void;
  onRemovePerson: (id: string) => void;
}

export const PersonList: React.FC<PersonListProps> = ({
  persons,
  totalIncome,
  onUpdatePerson,
  onAddPerson,
  onRemovePerson,
}) => {
  // Lokaler State für die Anzeige des freien Kulanz-Eingabefelds pro Person
  const [activeCustomInputs, setActiveCustomInputs] = useState<Record<string, boolean>>({});

  const toggleCustomInput = (personId: string, show: boolean) => {
    setActiveCustomInputs((prev) => ({ ...prev, [personId]: show }));
  };

  return (
    <div className="person-list-section card">
      {/* Header */}
      <div className="section-header">
        <div className="section-title-wrap">
          <Icon icon="solar:users-group-two-rounded-bold-duotone" width="20" height="20" className="text-primary" />
          <h3 className="section-title">Personen & Nettoeinkommen ({persons.length})</h3>
        </div>
        <div className="header-meta-actions">
          <span className="badge badge-primary">
            Haushalt: {formatCurrency(totalIncome)}
          </span>
          <button type="button" className="btn btn-outline btn-sm" onClick={onAddPerson}>
            <Icon icon="solar:user-plus-bold" width="15" height="15" />
            <span>+ Person</span>
          </button>
        </div>
      </div>

      {/* Personen-Karten (strecken sich in der Höhe passend zu den Fixkosten) */}
      <div className="persons-grid-compact persons-list-stretch">
        {persons.map((person, index) => {
          const incomeShare = totalIncome > 0 ? (Math.max(0, person.netIncome) / totalIncome) * 100 : 0;
          const initials = person.name ? person.name.slice(0, 2).toUpperCase() : `P${index + 1}`;
          const isStandardBonus = [0, 5, 10, 15].includes(person.voluntaryBonusPercent);
          const showCustom = activeCustomInputs[person.id] || (!isStandardBonus && person.voluntaryBonusPercent > 0);

          return (
            <div
              key={person.id}
              className="person-card-compact"
              style={{ borderLeftColor: person.color }}
            >
              {/* Zeile 1: Avatar, Name, Farbwahl & Lösch-Button */}
              <div className="person-card-top-compact">
                <div className="person-avatar-wrap">
                  <div
                    className="person-avatar-small"
                    style={{ backgroundColor: person.color }}
                  >
                    <span>{initials}</span>
                  </div>
                  <input
                    type="text"
                    className="person-name-compact-input"
                    value={person.name}
                    placeholder={`Person ${index + 1}`}
                    onChange={(e) => onUpdatePerson(person.id, { name: e.target.value })}
                  />
                </div>

                <div className="person-card-actions">
                  <div className="color-dots-compact">
                    {COLOR_PALETTE.slice(0, 5).map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`color-dot-mini ${c === person.color ? 'active' : ''}`}
                        style={{ backgroundColor: c }}
                        onClick={() => onUpdatePerson(person.id, { color: c })}
                        title="Farbe wählen"
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    className={`btn btn-ghost btn-icon btn-sm ${persons.length <= 2 ? 'btn-disabled-hint' : 'btn-danger-hover'}`}
                    onClick={() => {
                      if (persons.length > 2) {
                        onRemovePerson(person.id);
                      }
                    }}
                    disabled={persons.length <= 2}
                    title={persons.length <= 2 ? 'Mindestens 2 Personen erforderlich (nicht löschbar)' : `${person.name || 'Person'} entfernen`}
                  >
                    <Icon icon="solar:trash-bin-trash-bold" width="15" height="15" />
                  </button>
                </div>
              </div>

              {/* Zeile 2: Nettoeinkommen (Kompakt, ohne Umbruch, mit viel Platz fürs €-Zeichen) */}
              <div className="person-income-row-compact">
                <div className="person-income-input-box">
                  <span className="person-income-label">Netto:</span>
                  <div className="input-with-adornment person-netto-input-wrap">
                    <input
                      type="number"
                      min="0"
                      step="50"
                      className="input-number"
                      value={person.netIncome === 0 ? '' : person.netIncome}
                      placeholder="0"
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        onUpdatePerson(person.id, { netIncome: isNaN(val) ? 0 : val });
                      }}
                    />
                    <span className="input-adornment">€</span>
                  </div>
                </div>

                <div className="income-share-pct-badge" title="Anteil am gemeinsamen Nettoeinkommen">
                  {formatPercent(incomeShare)} Haushalt
                </div>
              </div>

              {/* Zeile 3: Kulanz-Bonus (Eng zusammen, 0%, 5%, 10%, 15% + freies Eingabefeld) */}
              <div className="bonus-compact-row">
                <div className="bonus-label-group">
                  <Icon icon="solar:heart-bold" width="13" height="13" className="text-warning" />
                  <span className="bonus-label-text">Kulanz:</span>
                </div>

                <div className="bonus-pill-group-mini">
                  {[0, 5, 10, 15].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      className={`pill-btn-mini ${person.voluntaryBonusPercent === pct && !showCustom ? 'active' : ''}`}
                      onClick={() => {
                        toggleCustomInput(person.id, false);
                        onUpdatePerson(person.id, { voluntaryBonusPercent: pct });
                      }}
                    >
                      {pct === 0 ? '0%' : `+${pct}%`}
                    </button>
                  ))}

                  {/* Freies Prozentfeld */}
                  <div className="custom-bonus-input-wrap" title="Beliebigen Prozentwert eingeben">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      placeholder="Frei"
                      value={showCustom && person.voluntaryBonusPercent > 0 ? person.voluntaryBonusPercent : ''}
                      onFocus={() => toggleCustomInput(person.id, true)}
                      onChange={(e) => {
                        toggleCustomInput(person.id, true);
                        const val = parseFloat(e.target.value);
                        onUpdatePerson(person.id, { voluntaryBonusPercent: isNaN(val) ? 0 : val });
                      }}
                      className={`custom-bonus-mini-input ${showCustom && person.voluntaryBonusPercent > 0 ? 'active' : ''}`}
                    />
                    <span className="custom-bonus-unit">%</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PersonList;

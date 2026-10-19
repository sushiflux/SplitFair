import React from 'react';
import { Icon } from '@iconify/react';
import type { HouseholdScenario } from '../types';

interface ScenarioManagerCardProps {
  scenarios: HouseholdScenario[];
  activeScenario: HouseholdScenario;
  onSelectScenario: (id: string) => void;
  onAddScenario: () => void;
  onDeleteScenario: (id: string) => void;
  onResetScenario: () => void;
}

export const ScenarioManagerCard: React.FC<ScenarioManagerCardProps> = ({
  scenarios,
  activeScenario,
  onSelectScenario,
  onAddScenario,
  onDeleteScenario,
  onResetScenario,
}) => {
  return (
    <div className="scenario-manager-card card">
      <div className="section-header">
        <div className="section-title-wrap">
          <Icon icon="solar:home-smile-bold-duotone" width="22" height="22" className="text-primary" />
          <h3 className="section-title">Haushalt & Profil verwalten</h3>
        </div>
        <div className="scenario-manager-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onAddScenario}
          >
            <Icon icon="solar:add-circle-bold" width="16" height="16" />
            <span>Neuer Haushalt</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onResetScenario}
            title="Zurücksetzen"
          >
            <Icon icon="solar:restart-bold" width="15" height="15" />
            <span>Standardwerte</span>
          </button>
        </div>
      </div>

      <div className="scenario-select-row">
        <div className="scenario-picker-col">
          <label className="field-label">Aktuell ausgewählter Haushalt:</label>
          <div className="select-wrapper">
            <select
              value={activeScenario.id}
              onChange={(e) => onSelectScenario(e.target.value)}
              className="scenario-select-large"
            >
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.persons.length} Personen, {s.expenses.length} Posten)
                </option>
              ))}
            </select>
          </div>
        </div>

        {scenarios.length > 1 && (
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-danger-hover btn-sm"
            onClick={() => onDeleteScenario(activeScenario.id)}
            title={`"${activeScenario.name}" löschen`}
          >
            <Icon icon="solar:trash-bin-trash-bold-duotone" width="18" height="18" />
          </button>
        )}
      </div>
    </div>
  );
};

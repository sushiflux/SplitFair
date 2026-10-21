import type { HouseholdScenario } from '../types';
import { DEFAULT_SCENARIOS } from './presets';
import { migrateSplitModel } from './splitModels';

const STORAGE_KEY = 'splitfair_scenarios_v1';
const ACTIVE_SCENARIO_KEY = 'splitfair_active_scenario_id';

function sanitizeIcon(icon?: string): string {
  if (!icon) return 'solar:bill-list-bold-duotone';
  if (icon === 'solar:wifi-router-bold-duotone' || icon === 'solar:transmission-bold-duotone') {
    return 'solar:wi-fi-router-bold-duotone';
  }
  if (icon === 'solar:tv-bold-duotone') return 'solar:monitor-bold-duotone';
  if (icon === 'solar:water-drop-bold-duotone') return 'solar:waterdrop-bold-duotone';
  return icon;
}

/** Brings scenarios from the browser storage or from an imported backup up to the current format */
export function normalizeScenarios(scenarios: HouseholdScenario[]): HouseholdScenario[] {
  return scenarios.map((sc) => ({
    ...sc,
    activeModel: migrateSplitModel(sc.activeModel),
    expenses: (sc.expenses || []).map((exp) => ({
      ...exp,
      icon: sanitizeIcon(exp.icon),
    })),
  }));
}

export function loadScenarios(): HouseholdScenario[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SCENARIOS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return normalizeScenarios(parsed);
    }
  } catch (err) {
    console.error('Fehler beim Laden aus LocalStorage:', err);
  }
  return DEFAULT_SCENARIOS;
}

export function saveScenarios(scenarios: HouseholdScenario[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  } catch (err) {
    console.error('Fehler beim Speichern im LocalStorage:', err);
  }
}

export function getActiveScenarioId(scenarios: HouseholdScenario[]): string {
  const saved = localStorage.getItem(ACTIVE_SCENARIO_KEY);
  if (saved && scenarios.some((s) => s.id === saved)) {
    return saved;
  }
  return scenarios[0]?.id || DEFAULT_SCENARIOS[0].id;
}

export function setActiveScenarioId(id: string): void {
  localStorage.setItem(ACTIVE_SCENARIO_KEY, id);
}

export function exportScenariosAsJSON(scenarios: HouseholdScenario[]): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(scenarios, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `splitfair-haushalt-backup-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

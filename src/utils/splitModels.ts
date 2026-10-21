import type { Expense, SplitModel } from '../types';

/** The three ways to split costs; a split model either uses them per position ("configured") or for all positions */
export type SplitMethod = 'proportional' | 'equal' | 'equal_pocket';

export const SPLIT_METHOD_LABELS: Record<SplitMethod, string> = {
  proportional: 'Fair nach Netto',
  equal: '50:50',
  equal_pocket: 'Gleiches Restbudget',
};

/** Same icons as the model columns use */
export const SPLIT_METHOD_ICONS: Record<SplitMethod, string> = {
  proportional: 'solar:scale-bold',
  equal: 'solar:users-group-two-rounded-bold',
  equal_pocket: 'solar:wallet-money-bold',
};

/** Column titles of the model comparison */
export const SPLIT_MODEL_LABELS: Record<SplitModel, string> = {
  configured: 'Aktuelle Konfiguration',
  all_proportional: SPLIT_METHOD_LABELS.proportional,
  all_equal: SPLIT_METHOD_LABELS.equal,
  all_equal_pocket: SPLIT_METHOD_LABELS.equal_pocket,
};

/** The method a model applies to positions that follow it ("configured": the standard positions are fair by net income) */
export function getSplitMethod(model: SplitModel): SplitMethod {
  switch (model) {
    case 'all_equal':
      return 'equal';
    case 'all_equal_pocket':
      return 'equal_pocket';
    default:
      return 'proportional';
  }
}

/**
 * Converts a stored model name to the current ones. Before the "all positions" columns existed the names were
 * 'proportional', 'equal' and 'equal_pocket' and the rules of the single positions were always honoured.
 * 'proportional' therefore becomes "configured" (same numbers), the other two now apply to all positions.
 */
export function migrateSplitModel(stored: unknown): SplitModel {
  switch (stored) {
    case 'configured':
    case 'all_proportional':
    case 'all_equal':
    case 'all_equal_pocket':
      return stored;
    case 'equal':
      return 'all_equal';
    case 'equal_pocket':
      return 'all_equal_pocket';
    default:
      return 'configured';
  }
}

export interface PositionSplitLabel {
  label: string;
  icon: string;
}

/**
 * Describes how one position is split: by the active model, or by the position's own rule
 * ("equal parts", a participant selection). Returns null for 100% single payer positions,
 * they already carry their own tag.
 */
export function getPositionSplitLabel(
  expense: Expense,
  model: SplitModel,
  participantNames: string[] = []
): PositionSplitLabel | null {
  if (expense.splitType === 'exclusive' && expense.exclusivePayerId) return null;

  if (expense.splitType === 'equal') {
    return { label: 'Gleiche Teile', icon: SPLIT_METHOD_ICONS.equal };
  }

  const method = getSplitMethod(model);
  const methodLabel = SPLIT_METHOD_LABELS[method];
  if (expense.splitType === 'custom_participants' && participantNames.length > 0) {
    return { label: `${methodLabel} · nur ${participantNames.join(' & ')}`, icon: SPLIT_METHOD_ICONS[method] };
  }

  return { label: methodLabel, icon: SPLIT_METHOD_ICONS[method] };
}

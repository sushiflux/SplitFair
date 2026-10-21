import type { Expense, SplitModel } from '../types';

/** Names of the split models as shown on the position tags */
export const SPLIT_MODEL_LABELS: Record<SplitModel, string> = {
  proportional: 'Fair nach Netto',
  equal: '50:50',
  equal_pocket: 'Gleiches Restbudget',
};

/** Same icons as the model switch uses */
export const SPLIT_MODEL_ICONS: Record<SplitModel, string> = {
  proportional: 'solar:scale-bold',
  equal: 'solar:users-group-two-rounded-bold',
  equal_pocket: 'solar:wallet-money-bold',
};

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
    return { label: 'Gleiche Teile', icon: SPLIT_MODEL_ICONS.equal };
  }

  const modelLabel = SPLIT_MODEL_LABELS[model];
  if (expense.splitType === 'custom_participants' && participantNames.length > 0) {
    return { label: `${modelLabel} · nur ${participantNames.join(' & ')}`, icon: SPLIT_MODEL_ICONS[model] };
  }

  return { label: modelLabel, icon: SPLIT_MODEL_ICONS[model] };
}

import { describe, expect, it } from 'vitest';
import type { Expense, SplitModel } from '../types';
import { JOINT_ACCOUNT_ID } from '../types';
import { getPositionSplitLabel, SPLIT_MODEL_LABELS } from './splitModels';

const expense = (splitType: Expense['splitType'], extra: Partial<Expense> = {}): Expense => ({
  id: 'e1',
  title: 'Rent',
  amount: 100,
  category: 'wohnen',
  paidByPersonId: JOINT_ACCOUNT_ID,
  splitType,
  ...extra,
});

describe('getPositionSplitLabel', () => {
  it.each(['proportional', 'equal', 'equal_pocket'] as SplitModel[])(
    'names the active model for a normal position (%s)',
    (model) => {
      expect(getPositionSplitLabel(expense('default'), model)?.label).toBe(SPLIT_MODEL_LABELS[model]);
    }
  );

  it('names the models the way the user knows them', () => {
    expect(SPLIT_MODEL_LABELS).toEqual({
      proportional: 'Fair nach Netto',
      equal: '50:50',
      equal_pocket: 'Gleiches Restbudget',
    });
  });

  it('shows "Gleiche Teile" for a position set to equal parts, whatever the model is', () => {
    expect(getPositionSplitLabel(expense('equal'), 'equal_pocket')?.label).toBe('Gleiche Teile');
  });

  it('adds the participants for a participant selection', () => {
    const label = getPositionSplitLabel(expense('custom_participants'), 'proportional', ['Alex', 'Sam']);
    expect(label?.label).toBe('Fair nach Netto · nur Alex & Sam');
  });

  it('falls back to the model when the participant selection is empty', () => {
    expect(getPositionSplitLabel(expense('custom_participants'), 'equal', [])?.label).toBe('50:50');
  });

  it('returns nothing for a 100% single payer position, which has its own tag', () => {
    expect(getPositionSplitLabel(expense('exclusive', { exclusivePayerId: 'a' }), 'proportional')).toBeNull();
  });

  it('treats a single payer position without a payer like a normal one, as the calculation does', () => {
    expect(getPositionSplitLabel(expense('exclusive'), 'proportional')?.label).toBe('Fair nach Netto');
  });
});

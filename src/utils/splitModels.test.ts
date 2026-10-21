import { describe, expect, it } from 'vitest';
import type { Expense, SplitModel } from '../types';
import { JOINT_ACCOUNT_ID } from '../types';
import { getPositionSplitLabel, getSplitMethod, migrateSplitModel, SPLIT_MODEL_LABELS } from './splitModels';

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
  it.each([
    ['configured', 'Fair nach Netto'],
    ['all_proportional', 'Fair nach Netto'],
    ['all_equal', '50:50'],
    ['all_equal_pocket', 'Gleiches Restbudget'],
  ] as [SplitModel, string][])('names the method a normal position follows (%s)', (model, label) => {
    expect(getPositionSplitLabel(expense('default'), model)?.label).toBe(label);
  });

  it('shows "Gleiche Teile" for a position set to equal parts, whatever the model is', () => {
    expect(getPositionSplitLabel(expense('equal'), 'all_equal_pocket')?.label).toBe('Gleiche Teile');
  });

  it('adds the participants for a participant selection', () => {
    const label = getPositionSplitLabel(expense('custom_participants'), 'all_proportional', ['Alex', 'Sam']);
    expect(label?.label).toBe('Fair nach Netto · nur Alex & Sam');
  });

  it('falls back to the model when the participant selection is empty', () => {
    expect(getPositionSplitLabel(expense('custom_participants'), 'all_equal', [])?.label).toBe('50:50');
  });

  it('returns nothing for a 100% single payer position, which has its own tag', () => {
    expect(getPositionSplitLabel(expense('exclusive', { exclusivePayerId: 'a' }), 'configured')).toBeNull();
  });

  it('treats a single payer position without a payer like a normal one, as the calculation does', () => {
    expect(getPositionSplitLabel(expense('exclusive'), 'configured')?.label).toBe('Fair nach Netto');
  });
});

describe('model names', () => {
  it('names the columns the way the user knows them', () => {
    expect(SPLIT_MODEL_LABELS).toEqual({
      configured: 'Aktuelle Konfiguration',
      all_proportional: 'Fair nach Netto',
      all_equal: '50:50',
      all_equal_pocket: 'Gleiches Restbudget',
    });
  });

  it('maps every model to the method it applies', () => {
    expect(getSplitMethod('configured')).toBe('proportional');
    expect(getSplitMethod('all_proportional')).toBe('proportional');
    expect(getSplitMethod('all_equal')).toBe('equal');
    expect(getSplitMethod('all_equal_pocket')).toBe('equal_pocket');
  });
});

describe('migrateSplitModel', () => {
  it('keeps the current names', () => {
    for (const model of ['configured', 'all_proportional', 'all_equal', 'all_equal_pocket'] as SplitModel[]) {
      expect(migrateSplitModel(model)).toBe(model);
    }
  });

  it('turns the old "proportional" into the configured plan, which gives the same numbers as before', () => {
    expect(migrateSplitModel('proportional')).toBe('configured');
  });

  it('turns the old "equal" and "equal_pocket" into the matching "all positions" models', () => {
    expect(migrateSplitModel('equal')).toBe('all_equal');
    expect(migrateSplitModel('equal_pocket')).toBe('all_equal_pocket');
  });

  it('falls back to the configured plan for anything unknown or missing', () => {
    expect(migrateSplitModel(undefined)).toBe('configured');
    expect(migrateSplitModel('something else')).toBe('configured');
  });
});

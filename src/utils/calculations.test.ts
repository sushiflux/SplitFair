import { describe, expect, it } from 'vitest';
import type { CalculationResult, Expense, Person, SplitModel } from '../types';
import { JOINT_ACCOUNT_ID } from '../types';
import { calculateSplit } from './calculations';

const MODELS: SplitModel[] = ['configured', 'all_proportional', 'all_equal', 'all_equal_pocket'];

const person = (id: string, netIncome: number, voluntaryBonusPercent = 0, voluntaryBonusFixed = 0): Person => ({
  id,
  name: id.toUpperCase(),
  netIncome,
  color: '#000000',
  voluntaryBonusPercent,
  voluntaryBonusFixed,
});

const expense = (
  id: string,
  amount: number,
  splitType: Expense['splitType'] = 'default',
  extra: Partial<Expense> = {}
): Expense => ({
  id,
  title: id,
  amount,
  category: 'wohnen',
  paidByPersonId: JOINT_ACCOUNT_ID,
  splitType,
  ...extra,
});

/** Sum of the per-position shares of one person */
const positionSum = (result: CalculationResult, personId: string) =>
  result.positionBreakdowns.reduce(
    (sum, b) => sum + (b.shares.find((s) => s.personId === personId)?.amount ?? 0),
    0
  );

const finalShare = (result: CalculationResult, personId: string) =>
  result.personResults.find((r) => r.person.id === personId)!.finalShare;

const shareOf = (result: CalculationResult, expenseId: string, personId: string) =>
  result.positionBreakdowns
    .find((b) => b.expense.id === expenseId)!
    .shares.find((s) => s.personId === personId)!.amount;

const duo = [person('a', 3000), person('b', 2000)];

const scenarios: { name: string; persons: Person[]; expenses: Expense[] }[] = [
  { name: 'only shared positions', persons: duo, expenses: [expense('rent', 1200), expense('power', 100), expense('net', 50)] },
  {
    name: 'with a 100% single payer position',
    persons: duo,
    expenses: [expense('rent', 1200), expense('car', 300, 'exclusive', { exclusivePayerId: 'a' })],
  },
  { name: 'with a position set to equal parts', persons: duo, expenses: [expense('rent', 1200), expense('pet', 100, 'equal')] },
  {
    name: 'three people with a participant selection',
    persons: [person('a', 3000), person('b', 2000), person('c', 1500)],
    expenses: [expense('rent', 1500), expense('club', 200, 'custom_participants', { participantIds: ['a', 'b'] })],
  },
  { name: 'one person with a very low income', persons: [person('a', 5000), person('b', 600)], expenses: [expense('rent', 1800), expense('power', 200)] },
  {
    name: 'one person takes a 10% bonus, with a 100% single payer position',
    persons: [person('a', 3000, 10), person('b', 2000)],
    expenses: [expense('rent', 1200), expense('power', 100), expense('car', 300, 'exclusive', { exclusivePayerId: 'a' })],
  },
  {
    name: 'three people, two bonuses and a participant selection',
    persons: [person('a', 3000, 10), person('b', 2000), person('c', 1500, 5)],
    expenses: [expense('rent', 1500), expense('club', 200, 'custom_participants', { participantIds: ['a', 'b'] })],
  },
  { name: 'a fixed bonus', persons: [person('a', 3000, 0, 50), person('b', 2000)], expenses: [expense('rent', 1200), expense('power', 100)] },
  { name: 'everybody takes a bonus', persons: [person('a', 3000, 10), person('b', 2000, 5)], expenses: [expense('rent', 1200), expense('power', 100)] },
  {
    name: 'six positions with different rules',
    persons: duo,
    expenses: [
      expense('rent', 1200),
      expense('power', 100, 'equal'),
      expense('pet', 90, 'equal'),
      expense('food', 500),
      expense('car', 300, 'exclusive', { exclusivePayerId: 'a' }),
      expense('phone', 45, 'exclusive', { exclusivePayerId: 'b' }),
    ],
  },
];

describe.each(scenarios)('calculateSplit: $name', ({ persons, expenses }) => {
  describe.each(MODELS)('model %s', (model) => {
    const result = calculateSplit(persons, expenses, model);

    it('splits every position completely', () => {
      for (const b of result.positionBreakdowns) {
        const sum = b.shares.reduce((s, x) => s + x.amount, 0);
        expect(sum).toBeCloseTo(b.expense.amount, 1);
      }
    });

    it('shows the same person totals in the position details as in the summary', () => {
      for (const p of persons) {
        expect(positionSum(result, p.id)).toBeCloseTo(finalShare(result, p.id), 1);
      }
    });

    it('lets the person totals add up to the total costs', () => {
      const sum = result.personResults.reduce((s, r) => s + r.finalShare, 0);
      expect(sum).toBeCloseTo(result.totalExpenses, 1);
    });
  });
});

describe('calculateSplit: model results', () => {
  const expenses = [expense('rent', 1200)];

  it('all_proportional splits by net income', () => {
    const r = calculateSplit(duo, expenses, 'all_proportional');
    expect(shareOf(r, 'rent', 'a')).toBeCloseTo(720, 2);
    expect(shareOf(r, 'rent', 'b')).toBeCloseTo(480, 2);
  });

  it('all_equal splits into equal parts', () => {
    const r = calculateSplit(duo, expenses, 'all_equal');
    expect(shareOf(r, 'rent', 'a')).toBeCloseTo(600, 2);
    expect(shareOf(r, 'rent', 'b')).toBeCloseTo(600, 2);
  });

  it('configured splits positions without a rule of their own by net income', () => {
    const r = calculateSplit(duo, expenses, 'configured');
    expect(shareOf(r, 'rent', 'a')).toBeCloseTo(720, 2);
    expect(shareOf(r, 'rent', 'b')).toBeCloseTo(480, 2);
  });

  it('all_equal_pocket leaves everybody the same money after all costs, even with a 100% single payer position', () => {
    const withCar = [expense('rent', 1200), expense('power', 100), expense('car', 300, 'exclusive', { exclusivePayerId: 'a' })];
    const r = calculateSplit(duo, withCar, 'all_equal_pocket');
    const [a, b] = r.personResults;
    expect(a.remainingBudget).toBeCloseTo(b.remainingBudget, 1);
  });

  // Regression: the position details used to ignore the model and looked like "fair by net income"
  it('all_equal_pocket changes the position details, not only the person totals', () => {
    const fair = calculateSplit(duo, expenses, 'all_proportional');
    const pocket = calculateSplit(duo, expenses, 'all_equal_pocket');
    expect(shareOf(pocket, 'rent', 'a')).toBeGreaterThan(shareOf(fair, 'rent', 'a'));
    expect(shareOf(pocket, 'rent', 'b')).toBeLessThan(shareOf(fair, 'rent', 'b'));
    expect(shareOf(pocket, 'rent', 'a')).toBeCloseTo(finalShare(pocket, 'a'), 1);
  });

  it('all_equal_pocket lets a very low income pay nothing instead of going negative', () => {
    const r = calculateSplit([person('a', 5000), person('b', 600)], [expense('rent', 1800), expense('power', 200)], 'all_equal_pocket');
    expect(finalShare(r, 'b')).toBe(0);
    expect(finalShare(r, 'a')).toBeCloseTo(2000, 1);
  });
});

describe('calculateSplit: configured plan versus "all positions"', () => {
  // Positions with different rules, like the ones in "Kosten & Personen"
  const mixed = [
    expense('rent', 1200),
    expense('power', 100, 'equal'),
    expense('pet', 90, 'equal'),
    expense('food', 500),
    expense('car', 300, 'exclusive', { exclusivePayerId: 'a' }),
    expense('phone', 45, 'exclusive', { exclusivePayerId: 'b' }),
  ];

  it('configured follows the rule of every position', () => {
    const r = calculateSplit(duo, mixed, 'configured');
    expect(shareOf(r, 'rent', 'a')).toBeCloseTo(720, 2); // by net income
    expect(shareOf(r, 'power', 'a')).toBeCloseTo(50, 2); // equal parts
    expect(shareOf(r, 'car', 'a')).toBeCloseTo(300, 2); // 100% A
    expect(shareOf(r, 'phone', 'a')).toBeCloseTo(0, 2); // 100% B
  });

  it('all_proportional splits EVERY position by net income, also 100% and equal parts positions', () => {
    const r = calculateSplit(duo, mixed, 'all_proportional');
    for (const e of mixed) {
      expect(shareOf(r, e.id, 'a')).toBeCloseTo(e.amount * 0.6, 1);
      expect(shareOf(r, e.id, 'b')).toBeCloseTo(e.amount * 0.4, 1);
    }
  });

  it('all_equal splits EVERY position into equal parts, also 100% positions', () => {
    const r = calculateSplit(duo, mixed, 'all_equal');
    for (const e of mixed) {
      expect(shareOf(r, e.id, 'a')).toBeCloseTo(e.amount / 2, 1);
      expect(shareOf(r, e.id, 'b')).toBeCloseTo(e.amount / 2, 1);
    }
  });

  it('changes every position when switching between the "all positions" models', () => {
    const fair = calculateSplit(duo, mixed, 'all_proportional');
    const equal = calculateSplit(duo, mixed, 'all_equal');
    for (const e of mixed) {
      expect(shareOf(fair, e.id, 'a')).not.toBeCloseTo(shareOf(equal, e.id, 'a'), 1);
    }
  });

  it('shows the rule that was used for a position, not the one set in the fixed costs', () => {
    const configured = calculateSplit(duo, mixed, 'configured');
    const all = calculateSplit(duo, mixed, 'all_equal');
    expect(configured.positionBreakdowns.map((b) => b.expense.splitType)).toEqual(mixed.map((e) => e.splitType));
    expect(all.positionBreakdowns.every((b) => b.expense.splitType === 'default')).toBe(true);
  });

  it('does not change the given fixed costs', () => {
    const before = JSON.stringify(mixed);
    calculateSplit(duo, mixed, 'all_equal');
    expect(JSON.stringify(mixed)).toBe(before);
  });

  it('configured gives the same result as all_proportional when no position has a rule of its own', () => {
    const plain = [expense('rent', 1200), expense('power', 100)];
    const a = calculateSplit(duo, plain, 'configured');
    const b = calculateSplit(duo, plain, 'all_proportional');
    expect(finalShare(a, 'a')).toBe(finalShare(b, 'a'));
    expect(finalShare(a, 'b')).toBe(finalShare(b, 'b'));
  });
});

describe('calculateSplit: voluntary bonus', () => {
  const rent = [expense('rent', 1200)];

  it('lets the person take the percentage on top and relieves the other by the same amount, per position', () => {
    const r = calculateSplit([person('a', 3000, 10), person('b', 2000)], rent, 'configured');
    expect(shareOf(r, 'rent', 'a')).toBeCloseTo(792, 2); // 720 + 10%
    expect(shareOf(r, 'rent', 'b')).toBeCloseTo(408, 2); // 480 - 72
  });

  // Regression: the position details used to ignore the bonus, only the person totals changed
  it('shows the bonus in the position details and not only in the person totals', () => {
    const without = calculateSplit(duo, rent, 'configured');
    const withBonus = calculateSplit([person('a', 3000, 10), person('b', 2000)], rent, 'configured');
    expect(shareOf(withBonus, 'rent', 'a')).toBeGreaterThan(shareOf(without, 'rent', 'a'));
    expect(shareOf(withBonus, 'rent', 'a')).toBeCloseTo(finalShare(withBonus, 'a'), 1);
  });

  it('works in every model', () => {
    for (const model of MODELS) {
      const without = calculateSplit(duo, rent, model);
      const withBonus = calculateSplit([person('a', 3000, 10), person('b', 2000)], rent, model);
      expect(finalShare(withBonus, 'a')).toBeGreaterThan(finalShare(without, 'a'));
      expect(finalShare(withBonus, 'b')).toBeLessThan(finalShare(without, 'b'));
    }
  });

  it('marks the adjustment per position: plus for the one who takes it on, minus for the relieved', () => {
    const r = calculateSplit([person('a', 3000, 10), person('b', 2000)], rent, 'configured');
    const shares = r.positionBreakdowns[0].shares;
    expect(shares.find((s) => s.personId === 'a')!.voluntaryAdjustment).toBeCloseTo(72, 2);
    expect(shares.find((s) => s.personId === 'b')!.voluntaryAdjustment).toBeCloseTo(-72, 2);
  });

  it('reports bonus and relief that add up to the same amount', () => {
    const r = calculateSplit([person('a', 3000, 10), person('b', 2000), person('c', 1500)], rent, 'configured');
    const bonus = r.personResults.reduce((s, x) => s + x.voluntaryBonusAmount, 0);
    const relief = r.personResults.reduce((s, x) => s + x.voluntaryReliefAmount, 0);
    expect(bonus).toBeGreaterThan(0);
    expect(bonus).toBeCloseTo(relief, 1);
  });

  it('leaves a 100% single payer position untouched, nobody else could be relieved there', () => {
    const car = [expense('car', 300, 'exclusive', { exclusivePayerId: 'a' })];
    const r = calculateSplit([person('a', 3000, 10), person('b', 2000)], car, 'configured');
    expect(shareOf(r, 'car', 'a')).toBeCloseTo(300, 2);
    expect(shareOf(r, 'car', 'b')).toBeCloseTo(0, 2);
    expect(r.personResults[0].voluntaryBonusAmount).toBe(0);
  });

  it('takes a fixed bonus amount on top and relieves the other by that amount', () => {
    const base = calculateSplit(duo, rent, 'configured');
    const r = calculateSplit([person('a', 3000, 0, 50), person('b', 2000)], rent, 'configured');
    expect(finalShare(r, 'a')).toBeCloseTo(finalShare(base, 'a') + 50, 1);
    expect(finalShare(r, 'b')).toBeCloseTo(finalShare(base, 'b') - 50, 1);
  });

  it('never relieves somebody below zero, however high the fixed bonus is', () => {
    const r = calculateSplit([person('a', 3000, 0, 5000), person('b', 2000)], rent, 'configured');
    expect(finalShare(r, 'b')).toBeCloseTo(0, 1);
    expect(finalShare(r, 'a')).toBeCloseTo(1200, 1);
  });

  it('changes nothing for a bonus of 0', () => {
    const a = calculateSplit(duo, rent, 'configured');
    const b = calculateSplit([person('a', 3000, 0), person('b', 2000, 0)], rent, 'configured');
    expect(finalShare(b, 'a')).toBe(finalShare(a, 'a'));
  });
});

describe('calculateSplit: edge cases', () => {
  it('returns an empty result without persons', () => {
    const r = calculateSplit([], [expense('rent', 100)], 'all_equal_pocket');
    expect(r.personResults).toHaveLength(0);
  });

  it('falls back to equal parts when nobody has an income', () => {
    for (const model of MODELS) {
      const r = calculateSplit([person('a', 0), person('b', 0)], [expense('rent', 100)], model);
      expect(shareOf(r, 'rent', 'a')).toBeCloseTo(50, 2);
      expect(shareOf(r, 'rent', 'b')).toBeCloseTo(50, 2);
    }
  });
});

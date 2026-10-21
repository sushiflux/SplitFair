import { describe, expect, it } from 'vitest';
import type { HouseholdScenario } from '../types';
import { normalizeScenarios } from './storage';

const scenario = (activeModel: string): HouseholdScenario =>
  ({
    id: 's1',
    name: 'Home',
    currency: '€',
    activeModel,
    updatedAt: '2026-10-01T00:00:00.000Z',
    persons: [],
    expenses: [],
  }) as unknown as HouseholdScenario;

describe('normalizeScenarios', () => {
  it('converts the model names of backups and stored data from before the "all positions" columns', () => {
    const result = normalizeScenarios([scenario('proportional'), scenario('equal'), scenario('equal_pocket')]);
    expect(result.map((s) => s.activeModel)).toEqual(['configured', 'all_equal', 'all_equal_pocket']);
  });

  it('is safe to run again on converted data, a chosen "all positions" model stays what it is', () => {
    const once = normalizeScenarios([scenario('proportional'), scenario('all_proportional')]);
    const twice = normalizeScenarios(once);
    expect(twice.map((s) => s.activeModel)).toEqual(['configured', 'all_proportional']);
  });

  it('keeps the rest of the scenario', () => {
    const [result] = normalizeScenarios([scenario('equal')]);
    expect(result.id).toBe('s1');
    expect(result.name).toBe('Home');
  });
});

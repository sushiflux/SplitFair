import type { ExpenseCategory, HouseholdScenario } from '../types';

export interface ExpenseQuickTemplate {
  title: string;
  defaultAmount: number;
  category: ExpenseCategory;
  icon: string;
  hint?: string;
}

export const EXPENSE_TEMPLATES: ExpenseQuickTemplate[] = [
  { title: 'Kaltmiete', defaultAmount: 950, category: 'wohnen', icon: 'solar:home-2-bold-duotone', hint: 'Monatliche Grundmiete' },
  { title: 'Nebenkosten', defaultAmount: 180, category: 'wohnen', icon: 'solar:bill-list-bold-duotone', hint: 'Betriebskosten/Vorauszahlung' },
  { title: 'Strom', defaultAmount: 95, category: 'energie', icon: 'solar:bolt-bold-duotone', hint: 'Ökostrom/Stadtwerke' },
  { title: 'Gas / Heizung', defaultAmount: 85, category: 'energie', icon: 'solar:fire-bold-duotone', hint: 'Gas- oder Fernwärmeabschlag' },
  { title: 'Internet & WLAN', defaultAmount: 45, category: 'internet', icon: 'solar:wi-fi-router-bold-duotone', hint: 'Glasfaser/DSL/Kabel' },
  { title: 'Rundfunkbeitrag (GEZ)', defaultAmount: 18.36, category: 'internet', icon: 'solar:monitor-bold-duotone', hint: 'Monatlich umgelegt (18,36 €)' },
  { title: 'Lebensmittel & Haushalt', defaultAmount: 550, category: 'haushalt', icon: 'solar:cart-large-2-bold-duotone', hint: 'Gemeinsamer Wocheneinkauf' },
  { title: 'Streaming (Netflix, Spotify etc.)', defaultAmount: 25, category: 'abos', icon: 'solar:play-circle-bold-duotone', hint: 'Gemeinsame Abos' },
  { title: 'Hausrat- & Haftpflicht', defaultAmount: 15, category: 'versicherung', icon: 'solar:shield-check-bold-duotone', hint: 'Wohnungsversicherungen' },
  { title: 'Rücklage Haushaltsreparaturen', defaultAmount: 50, category: 'sonstiges', icon: 'solar:wallet-money-bold-duotone', hint: 'Puffer für Neuanschaffungen' },
];

export const COLOR_PALETTE = [
  '#3b82f6', // Indigo/Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#14b8a6', // Teal
];

export const DEFAULT_SCENARIOS: HouseholdScenario[] = [
  {
    id: 'paar-standard',
    name: 'Unser Haushalt (Paar)',
    currency: '€',
    activeModel: 'proportional',
    updatedAt: new Date().toISOString(),
    persons: [
      {
        id: 'p1',
        name: 'Alex',
        netIncome: 3100,
        color: '#3b82f6',
        voluntaryBonusPercent: 0,
        voluntaryBonusFixed: 0,
      },
      {
        id: 'p2',
        name: 'Sam',
        netIncome: 2100,
        color: '#10b981',
        voluntaryBonusPercent: 0,
        voluntaryBonusFixed: 0,
      },
    ],
    expenses: [
      {
        id: 'e1',
        title: 'Miete warm',
        amount: 1180,
        category: 'wohnen',
        paidByPersonId: 'joint_account', // Gemeinschaftskonto
        splitType: 'default',
        icon: 'solar:home-2-bold-duotone',
      },
      {
        id: 'e2',
        title: 'Strom',
        amount: 90,
        category: 'energie',
        paidByPersonId: 'joint_account', // Gemeinschaftskonto
        splitType: 'default',
        icon: 'solar:bolt-bold-duotone',
      },
      {
        id: 'e3',
        title: 'Highspeed Internet & WLAN',
        amount: 45,
        category: 'internet',
        paidByPersonId: 'p1',
        splitType: 'exclusive',
        exclusivePayerId: 'p1', // Alex übernimmt 100% freiwillig!
        icon: 'solar:wi-fi-router-bold-duotone',
      },
      {
        id: 'e4',
        title: 'Gemeinsame Einkäufe & Essen',
        amount: 500,
        category: 'haushalt',
        paidByPersonId: 'p2',
        splitType: 'default',
        icon: 'solar:cart-large-2-bold-duotone',
      },
      {
        id: 'e5',
        title: 'Rundfunkbeitrag (GEZ)',
        amount: 18.36,
        category: 'sonstiges',
        paidByPersonId: 'p1',
        splitType: 'default',
        icon: 'solar:monitor-bold-duotone',
      },
    ],
  },
  {
    id: 'wg-kastanie',
    name: '3er-WG Kastanie',
    currency: '€',
    activeModel: 'proportional',
    updatedAt: new Date().toISOString(),
    persons: [
      {
        id: 'wg-1',
        name: 'Jonas',
        netIncome: 2400,
        color: '#3b82f6',
        voluntaryBonusPercent: 5, // Übernimmt 5% freiwilligen Bonus
        voluntaryBonusFixed: 0,
      },
      {
        id: 'wg-2',
        name: 'Mia',
        netIncome: 1800,
        color: '#ec4899',
        voluntaryBonusPercent: 0,
        voluntaryBonusFixed: 0,
      },
      {
        id: 'wg-3',
        name: 'Leon',
        netIncome: 1200,
        color: '#f59e0b',
        voluntaryBonusPercent: 0,
        voluntaryBonusFixed: 0,
      },
    ],
    expenses: [
      {
        id: 'wg-e1',
        title: 'WG-Gesamtmiete warm',
        amount: 1650,
        category: 'wohnen',
        paidByPersonId: 'wg-1',
        splitType: 'default',
        icon: 'solar:home-2-bold-duotone',
      },
      {
        id: 'wg-e2',
        title: 'Strom & Ökogas',
        amount: 140,
        category: 'energie',
        paidByPersonId: 'wg-2',
        splitType: 'default',
        icon: 'solar:bolt-bold-duotone',
      },
      {
        id: 'wg-e3',
        title: 'Glasfaser Gigabit Internet',
        amount: 55,
        category: 'internet',
        paidByPersonId: 'wg-1',
        splitType: 'default',
        icon: 'solar:wi-fi-router-bold-duotone',
      },
      {
        id: 'wg-e4',
        title: 'GEZ Rundfunkbeitrag',
        amount: 18.36,
        category: 'sonstiges',
        paidByPersonId: 'wg-3',
        splitType: 'equal', // 50:50 bzw. zu gleichen Teilen unter allen 3
        icon: 'solar:monitor-bold-duotone',
      },
    ],
  },
];

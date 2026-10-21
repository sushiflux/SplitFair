/**
 * configured: every position follows its own rule from "Kosten & Personen" (standard positions: fair by net income)
 * all_*: one method for ALL positions, the rules of the single positions are ignored
 */
export type SplitModel = 'configured' | 'all_proportional' | 'all_equal' | 'all_equal_pocket';

export type ExpenseSplitType = 'default' | 'equal' | 'exclusive' | 'custom_participants';

export const JOINT_ACCOUNT_ID = 'joint_account';

export interface Person {
  id: string;
  name: string;
  netIncome: number; // in Euro/Monat
  color: string;     // Hex-Farbe für UI und Charts
  voluntaryBonusPercent: number; // Freiwilliger Zuschlag in % (z.B. 0, 5, 10, ...)
  voluntaryBonusFixed: number;   // Freiwilliger fester Zuschlag in €
}

export interface Expense {
  id: string;
  title: string;
  amount: number;       // Monatlich in Euro
  category: ExpenseCategory;
  paidByPersonId: string; // 'joint_account' (Gemeinschaftskonto) oder person.id
  splitType: ExpenseSplitType;
  exclusivePayerId?: string; // Wenn splitType === 'exclusive': Diese Person zahlt 100%
  participantIds?: string[];  // Wenn splitType === 'custom_participants': Nur diese Personen teilen
  icon?: string;
  color?: string; // Individuelle Akzentfarbe für Icon & Posten
}

export type ExpenseCategory = 
  | 'wohnen'
  | 'energie'
  | 'internet'
  | 'haushalt'
  | 'mobilitaet'
  | 'abos'
  | 'versicherung'
  | 'sonstiges';

export interface PersonResult {
  person: Person;
  baseShare: number;           // Rechnerischer Anteil vor freiwilligem Bonus
  voluntaryBonusAmount: number;// Freiwilliger Aufschlag in €
  voluntaryReliefAmount: number;// Entlastung durch Bonus anderer in €
  finalShare: number;          // Tatsächlicher Soll-Anteil an den Gesamtkosten
  sharePercentageOfTotal: number; // % an den gesamten monatlichen Fixkosten
  sharePercentageOfIncome: number; // % des eigenen Nettoeinkommens (Belastungsquote)
  remainingBudget: number;     // Nettoeinkommen minus Fixkosten (Freies Geld / Taschengeld)
  alreadyPaidAmount: number;   // Betrag, den die Person privat vom eigenen Konto vorgestreckt hat
  jointContribution: number;   // Anteil, der aufs Gemeinschaftskonto eingezahlt werden muss
  netBalance: number;          // Differenz aus Vorleistungen und Soll
}

export interface TransferInstruction {
  fromPersonId: string;
  fromName: string;
  toPersonId: string;
  toName: string;
  amount: number;
  isToJointAccount?: boolean;
}

export interface ExpensePositionShare {
  personId: string;
  personName: string;
  color: string;
  amount: number;
  percent: number;
  voluntaryAdjustment: number; // Part of the amount that comes from the voluntary bonus: + takes on more, - is relieved
}

export interface ExpensePositionBreakdown {
  expense: Expense;
  shares: ExpensePositionShare[];
  isPaidFromJoint: boolean;
  payerName: string;
}

export interface CategorySummary {
  category: ExpenseCategory;
  name: string;
  amount: number;
  percent: number;
  color: string;
  icon: string;
}

export interface CalculationResult {
  totalIncome: number;
  totalExpenses: number;
  jointAccountTotal: number;     // Summe aller Posten, die über das Gemeinschaftskonto laufen
  privateExpensesTotal: number;  // Summe aller Posten, die von Privatkonten bezahlt werden
  personResults: PersonResult[];
  transfers: TransferInstruction[];
  jointTransfers: { personId: string; personName: string; amount: number; color: string }[];
  positionBreakdowns: ExpensePositionBreakdown[];
  categorySummaries: CategorySummary[];
  model: SplitModel;
}

export type IconSetId = 'solar' | 'phosphor' | 'lucide' | 'tabler';

export interface HouseholdScenario {
  id: string;
  name: string;
  currency: string;
  persons: Person[];
  expenses: Expense[];
  activeModel: SplitModel;
  iconSet?: IconSetId;
  updatedAt: string;
}

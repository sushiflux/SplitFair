import type {
  CalculationResult,
  CategorySummary,
  Expense,
  ExpenseCategory,
  ExpensePositionBreakdown,
  ExpensePositionShare,
  Person,
  PersonResult,
  SplitModel,
  TransferInstruction,
} from '../types';
import { JOINT_ACCOUNT_ID } from '../types';
import { getSplitMethod } from './splitModels';

export function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

const CATEGORY_META: Record<ExpenseCategory, { name: string; color: string; icon: string }> = {
  wohnen: { name: 'Wohnen & Miete', color: '#3b82f6', icon: 'solar:home-2-bold-duotone' },
  energie: { name: 'Energie & Strom', color: '#f59e0b', icon: 'solar:bolt-bold-duotone' },
  internet: { name: 'Internet & Medien', color: '#06b6d4', icon: 'solar:wi-fi-router-bold-duotone' },
  haushalt: { name: 'Lebensmittel & Haushalt', color: '#10b981', icon: 'solar:cart-large-2-bold-duotone' },
  mobilitaet: { name: 'Mobilität & Auto', color: '#8b5cf6', icon: 'solar:wheel-bold-duotone' },
  abos: { name: 'Streaming & Abos', color: '#ec4899', icon: 'solar:play-circle-bold-duotone' },
  versicherung: { name: 'Versicherungen', color: '#14b8a6', icon: 'solar:shield-check-bold-duotone' },
  sonstiges: { name: 'Sonstiges & Puffer', color: '#64748b', icon: 'solar:wallet-money-bold-duotone' },
};

/** Base share of every person in one position, before the voluntary bonus */
interface RawPosition {
  expense: Expense;
  amount: number;
  isPaidFromJoint: boolean;
  raw: number[]; // same order as the persons
  percent: number[]; // base share in percent of the position
}

/** A position that simply follows the model: the rule set for the single position (100% payer, equal parts, selection) is dropped */
function withoutPositionRule(expense: Expense): Expense {
  return { ...expense, splitType: 'default', exclusivePayerId: undefined, participantIds: undefined };
}

export function calculateSplit(
  persons: Person[],
  expenses: Expense[],
  model: SplitModel = 'configured'
): CalculationResult {
  const totalIncome = persons.reduce((sum, p) => sum + Math.max(0, p.netIncome || 0), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + Math.max(0, e.amount || 0), 0);

  if (persons.length === 0) {
    return {
      totalIncome: 0,
      totalExpenses: 0,
      jointAccountTotal: 0,
      privateExpensesTotal: 0,
      personResults: [],
      transfers: [],
      jointTransfers: [],
      positionBreakdowns: [],
      categorySummaries: [],
      model,
    };
  }

  const baseCostMap: Record<string, number> = {};
  const paidMap: Record<string, number> = {};
  let jointAccountTotal = 0;
  let privateExpensesTotal = 0;

  persons.forEach((p) => {
    baseCostMap[p.id] = 0;
    paidMap[p.id] = 0;
  });

  // "Configured" honours the rule of every position. The "all ..." models apply ONE method to all positions,
  // so the rules of the single positions are ignored (the positions returned below show the rule that was used).
  const method = getSplitMethod(model);
  const positions = model === 'configured' ? expenses : expenses.map(withoutPositionRule);

  // "Equal pocket" needs its per-person weights before the positions are split, so that the per-position
  // shares and the person totals come from the same calculation and can never disagree.
  const pocketWeights =
    method === 'equal_pocket' && totalIncome > 0 && totalExpenses > 0
      ? calculatePocketWeights(persons, positions, totalIncome, totalExpenses)
      : null;

  // 1. Basisanteile pro Position (vor freiwilliger Kulanz)
  const rawPositions: RawPosition[] = [];

  positions.forEach((expense) => {
    const amount = Math.max(0, expense.amount || 0);
    const isPaidFromJoint = expense.paidByPersonId === JOINT_ACCOUNT_ID;

    if (isPaidFromJoint) {
      jointAccountTotal += amount;
    } else {
      privateExpensesTotal += amount;
      if (expense.paidByPersonId && paidMap[expense.paidByPersonId] !== undefined) {
        paidMap[expense.paidByPersonId] += amount;
      } else {
        paidMap[persons[0].id] += amount;
      }
    }

    const raw = persons.map(() => 0);
    const percent = persons.map(() => 0);

    // Fall A: 100% Alleinzahler
    if (expense.splitType === 'exclusive' && expense.exclusivePayerId) {
      const payerIndex = Math.max(0, persons.findIndex((p) => p.id === expense.exclusivePayerId));
      raw[payerIndex] = amount;
      percent[payerIndex] = 100;
    } else {
      // Fall B: Geteilte Kosten
      let activePersons = persons;
      if (expense.splitType === 'custom_participants' && expense.participantIds && expense.participantIds.length > 0) {
        const filtered = persons.filter((p) => expense.participantIds!.includes(p.id));
        if (filtered.length > 0) activePersons = filtered;
      }

      const isAlwaysEqual = expense.splitType === 'equal' || method === 'equal';
      // Weight of a person for this position: the net income, or the "equal pocket" weight in that model
      const weightOf = (p: Person) => (pocketWeights ? pocketWeights[p.id] : Math.max(0, p.netIncome || 0));
      const subWeight = activePersons.reduce((sum, p) => sum + weightOf(p), 0);

      persons.forEach((p, index) => {
        if (!activePersons.some((ap) => ap.id === p.id)) return;

        if (isAlwaysEqual || subWeight === 0) {
          raw[index] = amount / activePersons.length;
          percent[index] = (1 / activePersons.length) * 100;
        } else {
          const ratio = weightOf(p) / subWeight;
          raw[index] = amount * ratio;
          percent[index] = ratio * 100;
        }
      });
    }

    rawPositions.push({ expense, amount, isPaidFromJoint, raw, percent });
    raw.forEach((value, index) => {
      baseCostMap[persons[index].id] += value;
    });
  });

  // 2. (Modell "Gleiches Restbudget" ist bereits in den Basisanteilen oben berücksichtigt, siehe calculatePocketWeights)

  // 3. Freiwillige Kulanz (+5%, +10%), pro Position:
  //    Wer Kulanz gibt, trägt in jeder Position mit mindestens einer weiteren Person den Prozentsatz seines Anteils
  //    zusätzlich. Genau dieser Betrag entlastet die anderen Beteiligten dieser Position (nach ihrem Anteil).
  //    Positionen, die nur eine Person trägt (100% Alleinzahler), bleiben unverändert.
  //    Dadurch passen Positionen, Kategorien und Personen-Summen immer zusammen.
  const bonusPct = persons.map((p) => Math.max(0, p.voluntaryBonusPercent || 0));
  const bonusFixed = persons.map((p) => Math.max(0, p.voluntaryBonusFixed || 0));
  const takesBonus = persons.map((_, i) => bonusPct[i] > 0 || bonusFixed[i] > 0);

  const participantsOf = (raw: number[]) => raw.map((value, i) => (value > 0 ? i : -1)).filter((i) => i >= 0);
  const isShiftable = (participants: number[]) => participants.length >= 2 && participants.some((i) => takesBonus[i]);
  // Relieved are the participants without a bonus; if every participant gives one, all of them share the relief
  const receiversOf = (participants: number[]) => {
    const withoutBonus = participants.filter((i) => !takesBonus[i]);
    return withoutBonus.length > 0 ? withoutBonus : participants;
  };

  // A fixed bonus is spread over the positions where a shift is possible, in proportion to the person's share
  const shiftableBase = persons.map(() => 0);
  rawPositions.forEach((pos) => {
    const participants = participantsOf(pos.raw);
    if (!isShiftable(participants)) return;
    participants.forEach((i) => {
      if (takesBonus[i]) shiftableBase[i] += pos.raw[i];
    });
  });

  const bonusAmounts = persons.map(() => 0);
  const reliefAmounts = persons.map(() => 0);

  const positionBreakdowns: ExpensePositionBreakdown[] = rawPositions.map((pos) => {
    const adjustment = persons.map(() => 0);
    const participants = participantsOf(pos.raw);

    if (isShiftable(participants)) {
      const wanted = persons.map((_, i) =>
        takesBonus[i] && pos.raw[i] > 0
          ? pos.raw[i] * (bonusPct[i] / 100) + (shiftableBase[i] > 0 ? (bonusFixed[i] * pos.raw[i]) / shiftableBase[i] : 0)
          : 0
      );
      const wantedTotal = wanted.reduce((a, b) => a + b, 0);
      const receivers = receiversOf(participants);
      const receiverBase = receivers.reduce((sum, i) => sum + pos.raw[i], 0);
      // The relief can never exceed what the relieved persons pay in this position
      const shifted = Math.min(wantedTotal, receiverBase);
      const scale = wantedTotal > 0 ? shifted / wantedTotal : 0;

      wanted.forEach((value, i) => {
        adjustment[i] += value * scale;
        bonusAmounts[i] += value * scale;
      });
      receivers.forEach((i) => {
        const relief = (shifted * pos.raw[i]) / receiverBase;
        adjustment[i] -= relief;
        reliefAmounts[i] += relief;
      });
    }

    const shares: ExpensePositionShare[] = persons.map((p, i) => {
      const value = pos.raw[i] + adjustment[i];
      return {
        personId: p.id,
        personName: p.name,
        color: p.color,
        amount: round2(value),
        percent: pos.amount > 0 ? round2((value / pos.amount) * 100) : round2(pos.percent[i]),
        voluntaryAdjustment: round2(adjustment[i]),
      };
    });

    const payerPerson = persons.find((p) => p.id === pos.expense.paidByPersonId);
    const payerName = pos.isPaidFromJoint ? 'Gemeinschaftskonto' : (payerPerson?.name || 'Girokonto');

    return { expense: pos.expense, shares, isPaidFromJoint: pos.isPaidFromJoint, payerName };
  });

  // 4. PersonResults
  const personResults: PersonResult[] = persons.map((p, index) => {
    const baseShare = round2(baseCostMap[p.id] || 0);
    const voluntaryBonusAmount = round2(bonusAmounts[index] || 0);
    const voluntaryReliefAmount = round2(reliefAmounts[index] || 0);

    let finalShare = Math.max(0, round2(baseShare + voluntaryBonusAmount - voluntaryReliefAmount));
    const netIncome = Math.max(0, p.netIncome || 0);
    const sharePercentageOfTotal = totalExpenses > 0 ? round2((finalShare / totalExpenses) * 100) : 0;
    const sharePercentageOfIncome = netIncome > 0 ? round2((finalShare / netIncome) * 100) : 0;
    const remainingBudget = round2(netIncome - finalShare);
    const alreadyPaidAmount = round2(paidMap[p.id] || 0);

    // Anteil an den Kosten des Gemeinschaftskontos
    const ratioOnTotal = totalExpenses > 0 ? finalShare / totalExpenses : 1 / persons.length;
    const jointContribution = round2(jointAccountTotal * ratioOnTotal);

    // Netto-Saldo für Privatkonto-Ausgleiche
    // Soll: finalShare. Hat privat gezahlt: alreadyPaidAmount. Hat noch Gemeinschaftskonto-Pflicht: jointContribution.
    // Saldo = alreadyPaidAmount - (finalShare - jointContribution)
    const privateShareExpected = finalShare - jointContribution;
    const netBalance = round2(alreadyPaidAmount - privateShareExpected);

    return {
      person: p,
      baseShare,
      voluntaryBonusAmount,
      voluntaryReliefAmount,
      finalShare,
      sharePercentageOfTotal,
      sharePercentageOfIncome,
      remainingBudget,
      alreadyPaidAmount,
      jointContribution,
      netBalance,
    };
  });

  // Rundungskorrektur
  const sumFinal = personResults.reduce((sum, r) => sum + r.finalShare, 0);
  const diff = round2(totalExpenses - sumFinal);
  if (Math.abs(diff) >= 0.01 && personResults.length > 0) {
    const highest = [...personResults].sort((a, b) => b.finalShare - a.finalShare)[0];
    highest.finalShare = round2(highest.finalShare + diff);
    highest.remainingBudget = round2(highest.person.netIncome - highest.finalShare);
  }

  // 5. Überweisungen aufs Gemeinschaftskonto
  const jointTransfers = personResults.map((r) => ({
    personId: r.person.id,
    personName: r.person.name,
    amount: r.jointContribution,
    color: r.person.color,
  }));

  // 6. Privatkonto-Ausgleiche (falls jemand privat mehr/weniger vorgestreckt hat als privat geschuldet)
  const transfers = calculatePrivateTransfers(personResults);

  // 7. Kategorien-Zusammenfassung (für Diagramm)
  const catSums: Record<string, number> = {};
  expenses.forEach((e) => {
    const c = e.category || 'sonstiges';
    catSums[c] = (catSums[c] || 0) + Math.max(0, e.amount || 0);
  });

  const categorySummaries: CategorySummary[] = Object.keys(catSums).map((catKey) => {
    const c = catKey as ExpenseCategory;
    const meta = CATEGORY_META[c] || CATEGORY_META.sonstiges;
    const amount = round2(catSums[c]);
    const percent = totalExpenses > 0 ? round2((amount / totalExpenses) * 100) : 0;
    return {
      category: c,
      name: meta.name,
      amount,
      percent,
      color: meta.color,
      icon: meta.icon,
    };
  }).sort((a, b) => b.amount - a.amount);

  return {
    totalIncome: round2(totalIncome),
    totalExpenses: round2(totalExpenses),
    jointAccountTotal: round2(jointAccountTotal),
    privateExpensesTotal: round2(privateExpensesTotal),
    personResults,
    transfers,
    jointTransfers,
    positionBreakdowns,
    categorySummaries,
    model,
  };
}

/**
 * Weights for splitting the shared positions in the "equal pocket" model, where everybody should end up
 * with the same money left over after all costs.
 * 1. Target total per person: income minus the common remaining budget, scaled so the targets add up to the costs.
 * 2. Parts that do not depend on the model are honoured first: 100% payer positions and positions set to "equal".
 * 3. What a person still has to carry to reach the target is that person's weight for all remaining positions.
 * Without such special positions the person totals match the targets exactly.
 */
function calculatePocketWeights(
  persons: Person[],
  expenses: Expense[],
  totalIncome: number,
  totalExpenses: number
): Record<string, number> {
  const commonPocket = Math.max(0, totalIncome - totalExpenses) / persons.length;
  const targets = persons.map((p) => Math.max(0, Math.max(0, p.netIncome || 0) - commonPocket));
  const targetSum = targets.reduce((a, b) => a + b, 0);
  const scale = targetSum > 0 ? totalExpenses / targetSum : 0;

  const fixedParts: Record<string, number> = {};
  persons.forEach((p) => {
    fixedParts[p.id] = 0;
  });

  expenses.forEach((expense) => {
    const amount = Math.max(0, expense.amount || 0);
    if (expense.splitType === 'exclusive' && expense.exclusivePayerId) {
      const payerId = fixedParts[expense.exclusivePayerId] !== undefined ? expense.exclusivePayerId : persons[0].id;
      fixedParts[payerId] += amount;
    } else if (expense.splitType === 'equal') {
      persons.forEach((p) => {
        fixedParts[p.id] += amount / persons.length;
      });
    }
  });

  const weights: Record<string, number> = {};
  persons.forEach((p, index) => {
    weights[p.id] = Math.max(0, targets[index] * scale - fixedParts[p.id]);
  });
  return weights;
}

function calculatePrivateTransfers(results: PersonResult[]): TransferInstruction[] {
  const creditors = results
    .filter((r) => r.netBalance > 0.009)
    .map((r) => ({ id: r.person.id, name: r.person.name, balance: r.netBalance }))
    .sort((a, b) => b.balance - a.balance);

  const debtors = results
    .filter((r) => r.netBalance < -0.009)
    .map((r) => ({ id: r.person.id, name: r.person.name, balance: Math.abs(r.netBalance) }))
    .sort((a, b) => b.balance - a.balance);

  const transfers: TransferInstruction[] = [];
  let cIdx = 0;
  let dIdx = 0;

  while (cIdx < creditors.length && dIdx < debtors.length) {
    const creditor = creditors[cIdx];
    const debtor = debtors[dIdx];

    const amount = Math.min(creditor.balance, debtor.balance);
    if (amount > 0.009) {
      transfers.push({
        fromPersonId: debtor.id,
        fromName: debtor.name,
        toPersonId: creditor.id,
        toName: creditor.name,
        amount: round2(amount),
      });

      creditor.balance = round2(creditor.balance - amount);
      debtor.balance = round2(debtor.balance - amount);
    }

    if (creditor.balance <= 0.009) cIdx++;
    if (debtor.balance <= 0.009) dIdx++;
  }

  return transfers;
}

export function formatCurrency(amount: number, currency: string = '€'): string {
  const formatted = new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} ${currency}`;
}

export function formatPercent(value: number): string {
  return `${new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)} %`;
}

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

export function calculateSplit(
  persons: Person[],
  expenses: Expense[],
  model: SplitModel = 'proportional'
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

  // "Equal pocket" needs its per-person weights before the positions are split, so that the per-position
  // shares and the person totals come from the same calculation and can never disagree.
  const pocketWeights =
    model === 'equal_pocket' && totalIncome > 0 && totalExpenses > 0
      ? calculatePocketWeights(persons, expenses, totalIncome, totalExpenses)
      : null;

  // 1. Berechnung pro Position (Detail-Aufschlüsselung)
  const positionBreakdowns: ExpensePositionBreakdown[] = [];

  expenses.forEach((expense) => {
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

    const shares: ExpensePositionShare[] = [];

    // Fall A: 100% Alleinzahler
    if (expense.splitType === 'exclusive' && expense.exclusivePayerId) {
      const payerId = baseCostMap[expense.exclusivePayerId] !== undefined ? expense.exclusivePayerId : persons[0].id;
      baseCostMap[payerId] += amount;

      persons.forEach((p) => {
        const isThePayer = p.id === payerId;
        shares.push({
          personId: p.id,
          personName: p.name,
          color: p.color,
          amount: isThePayer ? amount : 0,
          percent: isThePayer ? 100 : 0,
        });
      });
    } else {
      // Fall B: Geteilte Kosten
      let activePersons = persons;
      if (expense.splitType === 'custom_participants' && expense.participantIds && expense.participantIds.length > 0) {
        const filtered = persons.filter((p) => expense.participantIds!.includes(p.id));
        if (filtered.length > 0) activePersons = filtered;
      }

      const isAlwaysEqual = expense.splitType === 'equal' || model === 'equal';
      // Weight of a person for this position: the net income, or the "equal pocket" weight in that model
      const weightOf = (p: Person) => (pocketWeights ? pocketWeights[p.id] : Math.max(0, p.netIncome || 0));
      const subWeight = activePersons.reduce((sum, p) => sum + weightOf(p), 0);

      persons.forEach((p) => {
        const isActive = activePersons.some((ap) => ap.id === p.id);
        if (!isActive) {
          shares.push({
            personId: p.id,
            personName: p.name,
            color: p.color,
            amount: 0,
            percent: 0,
          });
          return;
        }

        let shareAmount = 0;
        let sharePct = 0;

        if (isAlwaysEqual || subWeight === 0) {
          shareAmount = amount / activePersons.length;
          sharePct = (1 / activePersons.length) * 100;
        } else {
          const ratio = weightOf(p) / subWeight;
          shareAmount = amount * ratio;
          sharePct = ratio * 100;
        }

        baseCostMap[p.id] += shareAmount;
        shares.push({
          personId: p.id,
          personName: p.name,
          color: p.color,
          amount: round2(shareAmount),
          percent: round2(sharePct),
        });
      });
    }

    const payerPerson = persons.find((p) => p.id === expense.paidByPersonId);
    const payerName = isPaidFromJoint ? 'Gemeinschaftskonto' : (payerPerson?.name || 'Girokonto');

    positionBreakdowns.push({
      expense,
      shares,
      isPaidFromJoint,
      payerName,
    });
  });

  // 2. (Modell "Gleiches Restbudget" ist bereits in den Positionen oben berücksichtigt, siehe calculatePocketWeights)

  // 3. Freiwilliger Kulanz-Aufschlag (+5%, +10%)
  const bonusAmounts: Record<string, number> = {};
  let totalBonusPool = 0;

  persons.forEach((p) => {
    const base = baseCostMap[p.id] || 0;
    const pct = Math.max(0, p.voluntaryBonusPercent || 0);
    const fixed = Math.max(0, p.voluntaryBonusFixed || 0);
    const bonus = base * (pct / 100) + fixed;
    bonusAmounts[p.id] = bonus;
    totalBonusPool += bonus;
  });

  const reliefAmounts: Record<string, number> = {};
  const nonBonusPersons = persons.filter((p) => (p.voluntaryBonusPercent || 0) <= 0 && (p.voluntaryBonusFixed || 0) <= 0);

  if (totalBonusPool > 0) {
    if (nonBonusPersons.length > 0) {
      const nonBonusBaseTotal = nonBonusPersons.reduce((sum, p) => sum + (baseCostMap[p.id] || 0), 0);
      nonBonusPersons.forEach((p) => {
        const ratio = nonBonusBaseTotal > 0 ? (baseCostMap[p.id] || 0) / nonBonusBaseTotal : 1 / nonBonusPersons.length;
        reliefAmounts[p.id] = totalBonusPool * ratio;
      });
    } else {
      const avgBonus = totalBonusPool / persons.length;
      persons.forEach((p) => {
        reliefAmounts[p.id] = avgBonus;
      });
    }
  }

  // 4. PersonResults
  const personResults: PersonResult[] = persons.map((p) => {
    const baseShare = round2(baseCostMap[p.id] || 0);
    const voluntaryBonusAmount = round2(bonusAmounts[p.id] || 0);
    const voluntaryReliefAmount = round2(reliefAmounts[p.id] || 0);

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

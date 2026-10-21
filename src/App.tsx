import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import type { AppTab } from './components/NavigationTabs';
import { PersonList } from './components/PersonList';
import { ExpenseList } from './components/ExpenseList';
import { UnifiedModelTable } from './components/UnifiedModelTable';
import { ModelOverrideNote } from './components/ModelOverrideNote';
import { TransferInstructions } from './components/TransferInstructions';
import { SmartBreakdownHub } from './components/SmartBreakdownHub';
import { ShareExportModal } from './components/ShareExportModal';
import { Footer } from './components/Footer';
import type { Expense, HouseholdScenario, IconSetId, Person, SplitModel } from './types';
import { calculateSplit } from './utils/calculations';
import { COLOR_PALETTE, DEFAULT_SCENARIOS } from './utils/presets';
import { loadScenarios, saveScenarios } from './utils/storage';
import { convertExpensesToSet } from './utils/iconSets';
import './App.css';

export const App: React.FC = () => {
  // 1. Theme State (Dark / Light)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('splitfair_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    localStorage.setItem('splitfair_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // 2. Active Tab: 'overview' (Hauptseite: Wer bezahlt was) | 'settings' (Zweite Seite: Kosten & Personen)
  const [activeTab, setActiveTab] = useState<AppTab>('overview');

  // 3. Haushaltsdaten (Kompakt in 1 Haushalt gehalten)
  const [scenarios, setScenarios] = useState<HouseholdScenario[]>(loadScenarios);
  const activeScenario = useMemo(() => {
    return scenarios[0] || DEFAULT_SCENARIOS[0];
  }, [scenarios]);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Sync mit LocalStorage
  useEffect(() => {
    saveScenarios(scenarios);
  }, [scenarios]);

  // Helper zum Aktualisieren des Haushalts
  const updateHousehold = (updater: (prev: HouseholdScenario) => HouseholdScenario) => {
    setScenarios((prevScenarios) => {
      const current = prevScenarios[0] || DEFAULT_SCENARIOS[0];
      const updated = updater(current);
      return [{ ...updated, updatedAt: new Date().toISOString() }, ...prevScenarios.slice(1)];
    });
  };

  // 4. Berechnungen in Echtzeit
  const calculation = useMemo(() => {
    return calculateSplit(activeScenario.persons, activeScenario.expenses, activeScenario.activeModel);
  }, [activeScenario.persons, activeScenario.expenses, activeScenario.activeModel]);

  // Handler: Modell wechseln
  const handleChangeModel = (model: SplitModel) => {
    updateHousehold((prev) => ({ ...prev, activeModel: model }));
  };

  // Handler: Personen
  const handleUpdatePerson = (id: string, updates: Partial<Person>) => {
    updateHousehold((prev) => ({
      ...prev,
      persons: prev.persons.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  };

  const handleAddPerson = () => {
    const nextIndex = activeScenario.persons.length + 1;
    const nextColor = COLOR_PALETTE[(nextIndex - 1) % COLOR_PALETTE.length];
    const newPerson: Person = {
      id: `p-${Date.now()}`,
      name: `Person ${nextIndex}`,
      netIncome: 2000,
      color: nextColor,
      voluntaryBonusPercent: 0,
      voluntaryBonusFixed: 0,
    };

    updateHousehold((prev) => ({
      ...prev,
      persons: [...prev.persons, newPerson],
    }));
  };

  const handleRemovePerson = (id: string) => {
    if (activeScenario.persons.length <= 2) return;
    updateHousehold((prev) => ({
      ...prev,
      persons: prev.persons.filter((p) => p.id !== id),
      expenses: prev.expenses.map((e) => {
        if (e.paidByPersonId === id) {
          return { ...e, paidByPersonId: 'joint_account' };
        }
        if (e.exclusivePayerId === id) {
          return { ...e, splitType: 'default', exclusivePayerId: undefined };
        }
        return e;
      }),
    }));
  };

  // Handler: Fixkosten
  const handleAddExpense = (newExpenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...newExpenseData,
      id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };

    updateHousehold((prev) => ({
      ...prev,
      expenses: [...prev.expenses, newExpense],
    }));

    if (activeScenario.expenses.length === 0) {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
    }
  };

  const handleUpdateExpense = (id: string, updates: Partial<Expense>) => {
    updateHousehold((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
  };

  const handleRemoveExpense = (id: string) => {
    updateHousehold((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const handleUpdateAllExpensesSet = (newSet: IconSetId) => {
    updateHousehold((prev) => ({
      ...prev,
      iconSet: newSet,
      expenses: convertExpensesToSet(prev.expenses, newSet),
    }));
  };

  return (
    <>
      {/* Schlanker Header mit integrierter Top-Bar Navigation */}
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        expenseCount={activeScenario.expenses.length}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        onOpenShareModal={() => setIsShareModalOpen(true)}
      />

      <main className="app-wrapper">
        {/* =========================================================================
            SEITE 1: HAUPTSEITE ("Wer bezahlt was" - Übersicht, Aufteilung & Auswertung)
           ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="overview-page-layout">
            {/* 1. Ergebnis & Modellvergleich (Zusammengeführt in einer interaktiven Tabelle) */}
            <UnifiedModelTable
              persons={activeScenario.persons}
              expenses={activeScenario.expenses}
              activeModel={activeScenario.activeModel}
              onChangeModel={handleChangeModel}
            />

            {/* 2. Detaillierte Aufteilung vor Zahlungsanweisung */}
            <SmartBreakdownHub
              calculation={calculation}
              onNavigateToEdit={() => setActiveTab('settings')}
            />

            {/* 3. Zahlungsanweisungen & Ausgleich: Nur einblenden, wenn tatsächlich Kosten vom privaten Konto bezahlt wurden */}
            {calculation.privateExpensesTotal > 0 && (
              <TransferInstructions calculation={calculation} />
            )}
          </div>
        )}

        {/* =========================================================================
            SEITE 2: EINSTELLUNGEN ("Kosten & Personen erfassen" - Responsive Widescreen-Grid)
           ========================================================================= */}
        {activeTab === 'settings' && (
          <div className="settings-widescreen-grid">
            {/* Hint while an "all positions" model overrides the rules set below */}
            <div className="settings-full-row">
              <ModelOverrideNote model={activeScenario.activeModel} onChangeModel={handleChangeModel} />
            </div>

            {/* Linke Spalte: Personen & Nettoeinkommen */}
            <div className="settings-col-persons">
              <PersonList
                persons={activeScenario.persons}
                totalIncome={calculation.totalIncome}
                onUpdatePerson={handleUpdatePerson}
                onAddPerson={handleAddPerson}
                onRemovePerson={handleRemovePerson}
              />
            </div>

            {/* Rechte Spalte: Gemeinsame Fixkosten */}
            <div className="settings-col-expenses">
              <ExpenseList
                expenses={activeScenario.expenses}
                persons={activeScenario.persons}
                totalExpenses={calculation.totalExpenses}
                activeIconSet={activeScenario.iconSet || 'solar'}
                onUpdateAllExpensesSet={handleUpdateAllExpensesSet}
                onAddExpense={handleAddExpense}
                onUpdateExpense={handleUpdateExpense}
                onRemoveExpense={handleRemoveExpense}
                onDone={() => setActiveTab('overview')}
              />
            </div>
          </div>
        )}
      </main>

      {/* Modal: Teilen, Drucken & Exportieren */}
      <ShareExportModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        scenario={activeScenario}
        calculation={calculation}
        allScenarios={scenarios}
        onImportScenarios={(imported) => {
          setScenarios(imported);
        }}
      />

      {/* Footer with the app version and the copyright (the only place showing the version) */}
      <Footer />
    </>
  );
};

export default App;

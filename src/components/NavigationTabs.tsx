import React from 'react';
import { Icon } from '@iconify/react';

export type AppTab = 'overview' | 'settings';

interface NavigationTabsProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  personCount: number;
  expenseCount: number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onChangeTab,
  personCount,
  expenseCount,
}) => {
  return (
    <nav className="navigation-tabs-wrap no-print" aria-label="Hauptnavigation">
      <div className="nav-tabs-container">
        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => onChangeTab('overview')}
        >
          <div className="tab-icon-wrap">
            <Icon icon="solar:scale-bold-duotone" width="22" height="22" />
          </div>
          <div className="tab-text-wrap">
            <span className="tab-title">Hauptseite: Wer bezahlt was</span>
            <span className="tab-subtitle">Ergebnis, Aufteilung & Ausgleich</span>
          </div>
          {activeTab === 'overview' && <span className="tab-indicator" />}
        </button>

        <button
          type="button"
          className={`nav-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => onChangeTab('settings')}
        >
          <div className="tab-icon-wrap">
            <Icon icon="solar:pen-new-square-bold-duotone" width="22" height="22" />
          </div>
          <div className="tab-text-wrap">
            <span className="tab-title">Kosten & Personen erfassen</span>
            <span className="tab-subtitle">
              {personCount} Personen • {expenseCount} Fixkosten
            </span>
          </div>
          <span className="tab-badge-count">{expenseCount}</span>
          {activeTab === 'settings' && <span className="tab-indicator" />}
        </button>
      </div>
    </nav>
  );
};

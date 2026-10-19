import React from 'react';
import { Icon } from '@iconify/react';
import { BRANDING } from '../branding';
import type { AppTab } from './NavigationTabs';

interface HeaderProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  expenseCount: number;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onOpenShareModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onChangeTab,
  expenseCount,
  isDarkMode,
  onToggleTheme,
  onOpenShareModal,
}) => {
  return (
    <header className="app-header no-print">
      <div className="header-container">
        {/* Links: Kompaktes Logo & Titel */}
        <div className="brand-group">
          <div className="brand-logo-small" aria-hidden="true">
            <Icon icon="solar:scale-bold-duotone" width="22" height="22" />
          </div>
          <div className="brand-text-compact">
            <span className="brand-title">{BRANDING.appName}</span>
            <span className="badge badge-dev">{BRANDING.version}</span>
          </div>
        </div>

        {/* Mitte: Schlanke 2-Tab Navigation direkt in der Top-Bar */}
        <nav className="topbar-nav" aria-label="Hauptnavigation">
          <button
            type="button"
            className={`topbar-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => onChangeTab('overview')}
          >
            <Icon icon="solar:scale-bold-duotone" width="18" height="18" />
            <span className="tab-label">Wer bezahlt was</span>
          </button>

          <button
            type="button"
            className={`topbar-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => onChangeTab('settings')}
          >
            <Icon icon="solar:pen-new-square-bold-duotone" width="18" height="18" />
            <span className="tab-label">Kosten & Personen</span>
            <span className="topbar-badge" title={`${expenseCount} Fixkosten-Posten`}>
              {expenseCount}
            </span>
          </button>
        </nav>

        {/* Rechts: Teilen / Export & Theme-Toggle */}
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onOpenShareModal}
            title="Aufteilung teilen, drucken oder sichern"
          >
            <Icon icon="solar:share-bold-duotone" width="16" height="16" />
            <span className="hide-on-mobile">Teilen</span>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm theme-toggle-btn"
            onClick={onToggleTheme}
            title={isDarkMode ? 'Zu hellem Design wechseln' : 'Zu dunklem Design wechseln'}
            aria-label="Design-Modus wechseln"
          >
            <Icon
              icon={isDarkMode ? 'solar:sun-2-bold-duotone' : 'solar:moon-stars-bold-duotone'}
              width="19"
              height="19"
            />
          </button>
        </div>
      </div>
    </header>
  );
};

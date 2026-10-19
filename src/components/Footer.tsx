import React from 'react';
import { BRANDING } from '../branding';
import { Icon } from '@iconify/react';

export const Footer: React.FC = () => {
  return (
    <footer className="app-footer no-print">
      <div className="footer-container">
        <div className="footer-left">
          <span className="footer-brand">{BRANDING.appName}</span>
          <span className="footer-separator">•</span>
          <span className="footer-tagline">{BRANDING.appTagline}</span>
        </div>

        <div className="footer-right">
          <span className="footer-version badge badge-dev" title="Aktuelle Entwicklungsversion">
            {BRANDING.version}
          </span>
          <span className="footer-separator">•</span>
          <span className="footer-copyright">
            {BRANDING.copyrightText}
          </span>
          <span className="footer-separator">•</span>
          <span className="footer-author" title={BRANDING.supportEmail}>
            <Icon icon="solar:shield-check-bold" width="14" height="14" className="footer-badge-icon" />
            100% lokal & privat
          </span>
        </div>
      </div>
    </footer>
  );
};

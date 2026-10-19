import appVersion from 'virtual:app-version';

/**
 * Single Source of Truth für Branding, Versionierung & Metadaten.
 * The version is never typed in by hand: it comes from vite.config.ts (version.txt + "-dev" locally, the git tag in CI builds).
 */

export interface AppBranding {
  appName: string;
  appShortName: string;
  appTagline: string;
  companyName: string;
  copyrightYear: number;
  copyrightText: string;
  version: string;
  author: string;
  supportEmail: string;
}

export const BRANDING: AppBranding = {
  appName: "SplitFair",
  appShortName: "SplitFair",
  appTagline: "Smarter & fairer Fixkosten-Rechner für Paare, WGs & Familien",
  companyName: "SushiFlux",
  copyrightYear: 2026,
  copyrightText: "© 2026 SushiFlux",
  version: appVersion,
  author: "SushiFlux Develop",
  supportEmail: "githubsushifluxdevelop@ghostpass.de",
};

/**
 * Single Source of Truth für Branding, Versionierung & Metadaten.
 * Workspace-Regeln: SushiFlux, v2026.10.1-dev, Footer (c) 2026 SushiFlux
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
  version: "v2026.10.1-rc1",
  author: "SushiFlux Develop",
  supportEmail: "githubsushifluxdevelop@ghostpass.de",
};

# Developer Changelog – SplitFair

**[English](#english) · [Deutsch](#deutsch)**

---

## English

### v2026.10.1-dev – 2026-10-19 23:53:00

#### ✨ New
- **App Logo**: Vector source `branding/logo.svg` (circle cut into two equal-area halves by a point-symmetric S-curve, gradient stops keep ≥3:1 contrast on both theme canvases) plus `branding/logo-512.png` (transparent, rendered with headless Edge) for the Unraid icon. The header (`Header.tsx`) imports the SVG straight from `branding/`, `index.html` uses it as favicon.
- **Docker Production Image**: Multi-stage `Dockerfile` with `node:22-alpine` builder and `nginx:alpine` runtime.
- **Nginx SPA Configuration**: Created `nginx.conf` with client-side routing fallback (`try_files`), Gzip compression, and caching headers for static assets.
- **CI/CD Pipeline**: GitHub Actions release workflow (`.github/workflows/release.yml`) for multi-platform build (`linux/amd64`, `linux/arm64`) and GHCR push on `v*` tag triggers.
- **Unraid Template**: Configured `unraid-template.xml` with port 8088 mapping, project URLs, and container metadata.
- **Multi-Icon Architecture**: Dynamic resolver for Iconify icon sets (`solar`, `phosphor`, `lucide`, `tabler`) in `src/utils/iconSets.ts`.

#### 🔄 Refactoring & Optimization
- **Layout & Layout Shift Prevention**: Added `scrollbar-gutter: stable both-edges` and normalized KPI card heights.
- **Branding Architecture**: Centralized single source of truth in `src/branding.ts` with version `v2026.10.1-rc1` and `SushiFlux Develop` author details.
- **Linter & Type Cleanliness**: Fixed TypeScript type mappings, zero lint warnings with Oxlint.
- **Unraid Icon**: `unraid-template.xml` now points `<Icon>` to `icon.png` (Unraid cannot render the former Vite-template `favicon.svg` and showed a blank icon); removed the unused Vite-template `public/favicon.svg`. The PNG still has to be placed in the public `SplitFair_Unraid` repo.

---

## Deutsch

### v2026.10.1-dev – 2026-10-19 23:53:00

#### ✨ Neu
- **App-Logo**: Vektorquelle `branding/logo.svg` (Kreis, durch eine punktsymmetrische S-Kurve in zwei flächengleiche Hälften geteilt; die Verlaufsfarben halten auf beiden Theme-Hintergründen mindestens 3:1 Kontrast) sowie `branding/logo-512.png` (transparent, mit Headless-Edge gerendert) für das Unraid-Icon. Der Header (`Header.tsx`) importiert das SVG direkt aus `branding/`, `index.html` nutzt es als Favicon.
- **Docker-Produktions-Image**: Multi-Stage `Dockerfile` basierend auf `node:22-alpine` (Build) und `nginx:alpine` (Runtime).
- **Nginx SPA-Konfiguration**: `nginx.conf` mit SPA-Fallback-Routing (`try_files $uri $uri/ /index.html;`), Gzip-Kompression und Cache-Control-Headern für statische Assets.
- **CI/CD-Workflow**: GitHub Actions Release-Workflow (`.github/workflows/release.yml`) für automatisierte Multi-Arch-Builds (`linux/amd64`, `linux/arm64`) und GHCR-Push bei `v*`-Tags.
- **Unraid-Template**: Vollständiges XML-Template `unraid-template.xml` mit Port-Mapping 8088, Metadaten und zweisprachiger Dokumentation.
- **Multi-Icon-Architektur**: Universeller Icon-Resolver für Iconify-Sets (`solar`, `phosphor`, `lucide`, `tabler`) in `src/utils/iconSets.ts`.

#### 🔄 Refactorings & Optimierungen
- **Layout-Stabilität**: `scrollbar-gutter: stable both-edges` zur Vermeidung von Layout-Sprüngen bei dynamischen Inhalten, einheitliche KPI-Kartenhöhen und Trennlinien.
- **Zentrales Branding**: Konsistente Single Source of Truth in `src/branding.ts` mit Version `v2026.10.1-rc1` und `SushiFlux Develop` Autorenschaft.
- **Code-Qualität**: Saubere TypeScript-Typen, 0 Fehler und 0 Warnungen im Build- und Oxlint-Durchlauf.
- **Unraid-Icon**: `unraid-template.xml` zeigt bei `<Icon>` jetzt auf `icon.png` (Unraid kann das bisherige Vite-Template-`favicon.svg` nicht darstellen und zeigte ein leeres Icon); das ungenutzte `public/favicon.svg` aus dem Vite-Template ist entfernt. Das PNG muss noch in den öffentlichen `SplitFair_Unraid`-Repo gelegt werden.

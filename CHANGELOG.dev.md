# Developer Changelog – SplitFair

**[English](#english) · [Deutsch](#deutsch)**

---

## English

### v2026.10.1-dev – 2026-10-19 23:13:00

#### ✨ New
- **Docker Production Image**: Multi-stage `Dockerfile` with `node:22-alpine` builder and `nginx:alpine` runtime.
- **Nginx SPA Configuration**: Created `nginx.conf` with client-side routing fallback (`try_files`), Gzip compression, and caching headers for static assets.
- **CI/CD Pipeline**: GitHub Actions release workflow (`.github/workflows/release.yml`) for multi-platform build (`linux/amd64`, `linux/arm64`) and GHCR push on `v*` tag triggers.
- **Unraid Template**: Configured `unraid-template.xml` with port 8088 mapping, project URLs, and container metadata.
- **Multi-Icon Architecture**: Dynamic resolver for Iconify icon sets (`solar`, `phosphor`, `lucide`, `tabler`) in `src/utils/iconSets.ts`.

#### 🔄 Refactoring & Optimization
- **Layout & Layout Shift Prevention**: Added `scrollbar-gutter: stable both-edges` and normalized KPI card heights.
- **Branding Architecture**: Centralized single source of truth in `src/branding.ts` with version `v2026.10.1-rc1` and `SushiFlux Develop` author details.
- **Linter & Type Cleanliness**: Fixed TypeScript type mappings, zero lint warnings with Oxlint.

---

## Deutsch

### v2026.10.1-dev – 2026-10-19 23:13:00

#### ✨ Neu
- **Docker-Produktions-Image**: Multi-Stage `Dockerfile` basierend auf `node:22-alpine` (Build) und `nginx:alpine` (Runtime).
- **Nginx SPA-Konfiguration**: `nginx.conf` mit SPA-Fallback-Routing (`try_files $uri $uri/ /index.html;`), Gzip-Kompression und Cache-Control-Headern für statische Assets.
- **CI/CD-Workflow**: GitHub Actions Release-Workflow (`.github/workflows/release.yml`) für automatisierte Multi-Arch-Builds (`linux/amd64`, `linux/arm64`) und GHCR-Push bei `v*`-Tags.
- **Unraid-Template**: Vollständiges XML-Template `unraid-template.xml` mit Port-Mapping 8088, Metadaten und zweisprachiger Dokumentation.
- **Multi-Icon-Architektur**: Universeller Icon-Resolver für Iconify-Sets (`solar`, `phosphor`, `lucide`, `tabler`) in `src/utils/iconSets.ts`.

#### 🔄 Refactorings & Optimierungen
- **Layout-Stabilität**: `scrollbar-gutter: stable both-edges` zur Vermeidung von Layout-Sprüngen bei dynamischen Inhalten, einheitliche KPI-Kartenhöhen und Trennlinien.
- **Zentrales Branding**: Konsistente Single Source of Truth in `src/branding.ts` mit Version `v2026.10.1-rc1` und `SushiFlux Develop` Autorenschaft.
- **Code-Qualität**: Saubere TypeScript-Typen, 0 Fehler und 0 Warnungen im Build- und Oxlint-Durchlauf.

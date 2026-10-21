# Developer Changelog – SplitFair

**[English](#english) · [Deutsch](#deutsch)**

---

## English

### v2026.10.4 – 2026-10-22 00:15:00

#### ✨ New
- **Four model columns in the comparison** (`UnifiedModelTable`): "Aktuelle Konfiguration" (every position follows its own rule from "Kosten & Personen") plus "Fair nach Netto", "50:50" and "Gleiches Restbudget", each applied to ALL positions, so the rules of single positions (100% person, equal parts, selection) are ignored there. `SplitModel` is now `'configured' | 'all_proportional' | 'all_equal' | 'all_equal_pocket'`; `calculateSplit` drops the position rules for the `all_*` models (`withoutPositionRule`, the given expenses are not changed) and returns the rule that was really used in `positionBreakdowns[].expense`, so the detail view tags match. `splitModels.ts` got `getSplitMethod`, `migrateSplitModel` and the column labels.
- **Note while a column overrides the position rules** (`ModelOverrideNote`): shown in the overview and in "Kosten & Personen", with a button back to the configured plan.

#### 🔄 Change
- **Stored models are converted** (`normalizeScenarios` in `storage.ts`, used when loading and when importing a JSON backup): the old `proportional` becomes `configured` (same numbers as before), `equal` and `equal_pocket` become `all_equal` and `all_equal_pocket` (now for all positions, so numbers can differ for households that use position rules). The new names make the conversion unambiguous and safe to run again. New households start with "configured".
- **"Fair nach Netto" in the fixed-cost dropdown** now really means fair by net income in the configured plan; before it silently followed the model chosen above, which was misleading.
- The unused components `ModelSelector` and `ModelComparison` only got the new model names so they still compile.

#### Tests
- 162 Vitest tests (was 108): a scenario with six positions of different rules, "configured versus all positions" (every position changes between the `all_*` models, the given expenses stay untouched), tests for `migrateSplitModel` and the new `storage.test.ts`. The UI was checked in the browser: four columns, notes, tags and the conversion of all three old stored models. No Playwright suite yet.

---

### v2026.10.3 – 2026-10-21 23:52:00

RC build `v2026.10.3-rc2` (Unraid), rebuilt once on a later commit (tag moved, no version bump, commit marked `[no-bump]`).

#### 🔧 Fix
- **Voluntary bonus ("Kulanz") per position**: `calculateSplit` applied the bonus only to the person totals, so the position list and the category cards ignored it. The bonus is now applied per position (`RawPosition` base shares, then the shift step): a bonus person takes the percentage on top of their share in every position with at least one other participant, and exactly that amount relieves the other participants of that position by their share. Positions carried by one person alone (100% single payer) stay unchanged. If every participant of a position gives a bonus, all of them share the relief. A fixed bonus is spread over the shiftable positions by share, the relief never exceeds what the relieved persons pay. Person totals are the sum of the positions again, `ExpensePositionShare.voluntaryAdjustment` carries the part that comes from the bonus. Totals stay the same as before, except for positions that not everybody shares (single payer, participant selection): there no bonus is taken on the part nobody can relieve.

#### ✨ New
- **Split tag per position**: `src/utils/splitModels.ts` (`getPositionSplitLabel`) names how a position is split (active model, "Gleiche Teile" for a position set to equal parts, participants for a participant selection); shown next to the payer account in `SmartBreakdownHub`. A second tag "inkl. Kulanz" (tooltip: who +/- how much) marks positions with a bonus shift, and the budget cards explain the bonus/relief amount.

#### 🔄 Change
- **Larger end sums** in the detailed split: position total, shares per person, "Fixkosten gesamt", per-person budget values (label above a 1.2 rem value, negative free budget in red), category amounts and the donut centre. Category amounts no longer wrap (`white-space: nowrap`, the title wraps instead).
- **Contrast**: person colours used as text (`--person-color`) are darkened with `color-mix` in the light theme (e.g. green 2.3:1 -> 6.4:1 on `#f1f5f9`), unchanged in the dark theme.
- **Unraid template**: `unraid-template.xml` points to the moving tag `:rc`, so Unraid's "Update" always pulls the newest RC.
- **Version only in the footer**: the version badge is removed from the header (`Header.tsx`), the footer (`Footer.tsx`) is the only place that shows it (tooltip "Version" instead of "Aktuelle Entwicklungsversion", which was wrong for RC and release builds).
- **Copyright "SushiFlux Develop"**: `branding.ts` builds `copyrightText` from `COMPANY_NAME` and `COPYRIGHT_YEAR` (was the hand-typed "© 2026 SushiFlux", the short name is only meant for game mods); the share text (`ShareExportModal.tsx`) and `start-dev.ps1` use the same name.

#### Tests
- 108 Vitest tests: the position/total invariants now also run for scenarios with percentage and fixed bonus, plus bonus-specific tests and tests for the tag logic. Against the previous calculation 16 of them fail. No Playwright suite exists yet; the UI was checked with a throw-away browser script. The local Docker build check was skipped (Docker Desktop not running), the CI builds the image.

---

### v2026.10.2 – 2026-10-20 01:48:00

#### 🔧 Fix
- **"Equal pocket" position details**: `calculateSplit` computed the person totals of the `equal_pocket` model in a separate step after the per-position shares, so the position list and the category cards still showed the net-income split while only the totals changed. The per-person weights are now derived up front in `calculatePocketWeights` (100% payer positions and positions set to "equal" are honoured first) and used for the position shares; the person totals are the sum of the positions again, so both can no longer differ. Totals stay the same as before unless a person's income is too low to reach an equal remaining budget (that person pays 0, the others share the rest) or a position uses a participant selection (an equal remaining budget is then only approximate).

#### ✨ New
- **Unit tests**: Vitest 5 (`npm test`) with `src/utils/calculations.test.ts` (54 tests): per model and scenario every position is split completely, the position details equal the person totals and the totals add up to the costs, plus model-specific checks and a regression test for the bug above (fails against the old code). `npm audit`: 0 vulnerabilities.

---

### v2026.10.1 – 2026-10-20 00:14:00

#### ✨ New
- **App Logo**: Generated logo (S-split circle, violet/blue, hard-edged alpha) cropped to its content: `branding/logo.png` (320 px, no upscaling), `branding/logo-64.png` (header + favicon) and the untouched `branding/logo-original.png` as source. `Header.tsx` imports `logo-64.png` straight from `branding/`, `index.html` uses it as favicon. An earlier hand-made SVG variant was dropped again.
- **Versioning**: `scripts/git-hooks/post-commit` writes `version.txt` (`<year>.<month>.<counted commits>`, git-ignored); a commit message containing `[no-bump]` is not counted, `SKIPPED=1` covers the one earlier commit without the marker (`bdd857a`). `vite.config.ts` provides the version as virtual module `virtual:app-version` (typed in `src/app-version.d.ts`): dev server and local builds show `v<version.txt>-dev` and follow changes of the file without a restart, CI/Docker builds show the git tag via `ARG APP_VERSION` in the `Dockerfile` and `build-args` in `release.yml`. `branding.ts` no longer contains a hand-typed version, `start-dev.ps1` activates the hooks (`core.hooksPath`), creates `version.txt` if missing and prints the real version; `.gitattributes` forces LF for the hooks.
- **Docker Production Image**: Multi-stage `Dockerfile` with `node:22-alpine` builder and `nginx:alpine` runtime.
- **Nginx SPA Configuration**: Created `nginx.conf` with client-side routing fallback (`try_files`), Gzip compression, and caching headers for static assets.
- **CI/CD Pipeline**: GitHub Actions release workflow (`.github/workflows/release.yml`) for multi-platform build (`linux/amd64`, `linux/arm64`) and GHCR push on `v*` tag triggers.
- **Unraid Template**: Configured `unraid-template.xml` with port 8088 mapping, project URLs, and container metadata.
- **Multi-Icon Architecture**: Dynamic resolver for Iconify icon sets (`solar`, `phosphor`, `lucide`, `tabler`) in `src/utils/iconSets.ts`.

#### 🔄 Refactoring & Optimization
- **Layout & Layout Shift Prevention**: Added `scrollbar-gutter: stable both-edges` and normalized KPI card heights.
- **Branding Architecture**: Centralized single source of truth in `src/branding.ts` with `SushiFlux Develop` author details (the version now comes from `virtual:app-version`, see Versioning).
- **Linter & Type Cleanliness**: Fixed TypeScript type mappings, zero lint warnings with Oxlint.
- **Unraid Icon**: `unraid-template.xml` now points `<Icon>` to `icon.png` (Unraid cannot render the former Vite-template `favicon.svg` and showed a blank icon); removed the unused Vite-template `public/favicon.svg`. The PNG is published in the public `SplitFair_Unraid` repo (`090e56c`), which also got the same template fix.
- **Unraid WebUI link**: `<WebUI>` used `[PORT:8088]`, but Unraid's `[PORT:x]` is the container port (`DockerClient.php::getControlURL`, replaced by the host port only for NAT mappings). On `br0` there is no mapping, so the link pointed to a non-existent port 8088 while nginx listens on 80; now `[PORT:80]`.
- **RC Changelog**: `CHANGELOG.rc.md` reduced to ✨ New plus a short summary (first customer-facing entry), the third split model ("equal remaining budget") added, unverifiable WCAG claim removed.

---

## Deutsch

### v2026.10.4 – 2026-10-22 00:15:00

#### ✨ Neu
- **Vier Modellspalten im Vergleich** (`UnifiedModelTable`): „Aktuelle Konfiguration" (jeder Posten folgt seiner eigenen Regel aus „Kosten & Personen") plus „Fair nach Netto", „50:50" und „Gleiches Restbudget", jeweils für ALLE Posten angewendet, die Regeln einzelner Posten (100 % Person, gleiche Teile, Auswahl) werden dort also ignoriert. `SplitModel` ist jetzt `'configured' | 'all_proportional' | 'all_equal' | 'all_equal_pocket'`; `calculateSplit` lässt die Posten-Regeln bei den `all_*`-Modellen weg (`withoutPositionRule`, die übergebenen Fixkosten bleiben unverändert) und liefert in `positionBreakdowns[].expense` die Regel, die wirklich benutzt wurde, damit die Tags der Detail-Ansicht stimmen. `splitModels.ts` hat `getSplitMethod`, `migrateSplitModel` und die Spaltentitel bekommen.
- **Hinweis, solange eine Spalte die Posten-Regeln überstimmt** (`ModelOverrideNote`): in der Übersicht und in „Kosten & Personen", mit einem Knopf zurück zur aktuellen Konfiguration.

#### 🔄 Geändert
- **Gespeicherte Modelle werden umgesetzt** (`normalizeScenarios` in `storage.ts`, beim Laden und beim Import eines JSON-Backups): das alte `proportional` wird zu `configured` (gleiche Zahlen wie vorher), `equal` und `equal_pocket` werden zu `all_equal` und `all_equal_pocket` (jetzt für alle Posten, die Zahlen können sich bei Haushalten mit Posten-Regeln also ändern). Die neuen Namen machen die Umsetzung eindeutig und wiederholbar. Neue Haushalte starten mit „configured".
- **„Fair nach Netto" im Fixkosten-Dropdown** bedeutet in der aktuellen Konfiguration jetzt wirklich fair nach Netto; vorher folgte die Option unbemerkt dem oben gewählten Modell, das war irreführend.
- Die ungenutzten Komponenten `ModelSelector` und `ModelComparison` haben nur die neuen Modellnamen bekommen, damit sie weiter kompilieren.

#### Tests
- 162 Vitest-Tests (vorher 108): ein Szenario mit sechs Posten mit unterschiedlichen Regeln, „Konfiguration gegen alle Posten" (jeder Posten ändert sich zwischen den `all_*`-Modellen, die übergebenen Fixkosten bleiben unberührt), Tests für `migrateSplitModel` und die neue `storage.test.ts`. Die Oberfläche wurde im Browser geprüft: vier Spalten, Hinweise, Tags und die Umsetzung aller drei alten gespeicherten Modelle. Noch keine Playwright-Suite.

---

### v2026.10.3 – 2026-10-21 23:52:00

RC-Build `v2026.10.3-rc2` (Unraid), einmal auf einem späteren Commit neu gebaut (Tag verschoben, kein Versionssprung, Commit mit `[no-bump]` markiert).

#### 🔧 Behoben
- **Freiwillige Kulanz pro Posten**: `calculateSplit` hat die Kulanz nur auf die Personen-Summen angewendet, Posten-Liste und Kategorie-Karten haben sie ignoriert. Die Kulanz wird jetzt pro Posten angewendet (Basisanteile `RawPosition`, danach der Verschiebe-Schritt): Wer Kulanz gibt, trägt in jedem Posten mit mindestens einer weiteren Person den Prozentsatz seines Anteils zusätzlich, und genau dieser Betrag entlastet die anderen Beteiligten des Postens nach ihrem Anteil. Posten, die nur eine Person trägt (100 % Alleinzahler), bleiben unverändert. Geben alle Beteiligten eines Postens Kulanz, teilen sie sich die Entlastung. Ein fester Betrag verteilt sich nach Anteil auf die verschiebbaren Posten, die Entlastung übersteigt nie, was die Entlasteten in dem Posten zahlen. Die Personen-Summen sind wieder die Summe der Posten, `ExpensePositionShare.voluntaryAdjustment` trägt den Anteil aus der Kulanz. Die Summen bleiben wie bisher, außer bei Posten, die nicht alle teilen (Alleinzahler, Teilnehmerauswahl): dort gibt es keine Kulanz auf den Teil, den niemand entlasten kann.

#### ✨ Neu
- **Aufteilungs-Tag pro Posten**: `src/utils/splitModels.ts` (`getPositionSplitLabel`) benennt, wie ein Posten aufgeteilt wird (aktives Modell, „Gleiche Teile" bei einem Posten mit gleichen Teilen, Teilnehmer bei einer Teilnehmerauswahl); in `SmartBreakdownHub` neben dem Zahlkonto angezeigt. Ein zweites Tag „inkl. Kulanz" (Tooltip: wer +/- wie viel) markiert Posten mit Kulanz-Verschiebung, die Budget-Karten erklären den Kulanz-/Entlastungsbetrag.

#### 🔄 Geändert
- **Größere Endsummen** in der detaillierten Aufteilung: Posten-Summe, Anteile pro Person, „Fixkosten gesamt", Budget-Werte pro Person (Beschriftung über einem Wert mit 1,2 rem, negatives freies Budget rot), Kategorie-Beträge und Ringmitte. Kategorie-Beträge brechen nicht mehr um (`white-space: nowrap`, stattdessen bricht der Titel um).
- **Kontrast**: als Text genutzte Personenfarben (`--person-color`) werden im hellen Design mit `color-mix` abgedunkelt (z. B. Grün 2,3:1 -> 6,4:1 auf `#f1f5f9`), im dunklen Design unverändert.
- **Unraid-Template**: `unraid-template.xml` zeigt auf das bewegliche Tag `:rc`, dadurch holt „Update" in Unraid immer den neuesten RC.
- **Version nur im Footer**: Das Versions-Badge ist aus dem Header (`Header.tsx`) entfernt, der Footer (`Footer.tsx`) ist die einzige Stelle, die sie zeigt (Tooltip „Version" statt „Aktuelle Entwicklungsversion", das war bei RC- und Release-Builds falsch).
- **Copyright „SushiFlux Develop"**: `branding.ts` baut `copyrightText` aus `COMPANY_NAME` und `COPYRIGHT_YEAR` (vorher von Hand getipptes „© 2026 SushiFlux", der Kurzname ist nur für Game-Mods vorgesehen); der Teilen-Text (`ShareExportModal.tsx`) und `start-dev.ps1` nutzen denselben Namen.

#### Tests
- 108 Vitest-Tests: Die Invarianten Posten/Summen laufen jetzt auch für Szenarien mit prozentualer und fester Kulanz, dazu Kulanz-spezifische Tests und Tests für die Tag-Logik. Gegen die vorherige Rechnung scheitern 16 davon. Eine Playwright-Suite gibt es noch nicht; die Oberfläche wurde mit einem Wegwerf-Browserskript geprüft. Der lokale Docker-Build-Check entfiel (Docker Desktop lief nicht), das Image baut die CI.

---

### v2026.10.2 – 2026-10-20 01:48:00

#### 🔧 Behoben
- **Posten-Details bei „Gleiches Restbudget"**: `calculateSplit` hat die Personen-Summen des Modells `equal_pocket` in einem eigenen Schritt nach den Posten-Anteilen berechnet, sodass Posten-Liste und Kategorie-Karten weiter die Aufteilung nach Nettoeinkommen zeigten, während sich nur die Summen änderten. Die Gewichte pro Person werden jetzt vorab in `calculatePocketWeights` ermittelt (100-%-Alleinzahler-Posten und Posten mit „gleiche Teile" werden zuerst berücksichtigt) und für die Posten-Anteile genutzt; die Personen-Summen sind wieder die Summe der Posten, beides kann nicht mehr abweichen. Die Summen bleiben wie bisher, außer wenn das Einkommen einer Person zu niedrig für ein gleiches Restbudget ist (sie zahlt 0, die anderen teilen den Rest) oder ein Posten eine Teilnehmerauswahl nutzt (gleiches Restbudget dann nur näherungsweise).

#### ✨ Neu
- **Unit-Tests**: Vitest 5 (`npm test`) mit `src/utils/calculations.test.ts` (54 Tests): pro Modell und Szenario ist jeder Posten vollständig verteilt, die Posten-Details entsprechen den Personen-Summen und die Summen ergeben die Kosten, dazu modellspezifische Prüfungen und ein Regressionstest für den obigen Fehler (scheitert gegen den alten Code). `npm audit`: 0 Schwachstellen.

---

### v2026.10.1 – 2026-10-20 00:14:00

#### ✨ Neu
- **App-Logo**: Generiertes Logo (S-geteilter Kreis, Violett/Blau, harte Alpha-Kanten) auf den Inhalt zugeschnitten: `branding/logo.png` (320 px, ohne Hochskalieren), `branding/logo-64.png` (Header + Favicon) und das unveränderte `branding/logo-original.png` als Quelle. `Header.tsx` importiert `logo-64.png` direkt aus `branding/`, `index.html` nutzt es als Favicon. Eine zwischenzeitlich selbst gebaute SVG-Variante wurde wieder verworfen.
- **Versionierung**: `scripts/git-hooks/post-commit` schreibt `version.txt` (`<Jahr>.<Monat>.<gezählte Commits>`, git-ignoriert); ein Commit, dessen Nachricht `[no-bump]` enthält, zählt nicht mit, `SKIPPED=1` deckt den einen früheren Commit ohne Marker ab (`bdd857a`). `vite.config.ts` liefert die Version als virtuelles Modul `virtual:app-version` (Typen in `src/app-version.d.ts`): Dev-Server und lokale Builds zeigen `v<version.txt>-dev` und übernehmen Änderungen der Datei ohne Neustart, CI-/Docker-Builds zeigen das Git-Tag über `ARG APP_VERSION` im `Dockerfile` und `build-args` in `release.yml`. In `branding.ts` steht keine handgetippte Version mehr, `start-dev.ps1` aktiviert die Hooks (`core.hooksPath`), legt `version.txt` bei Bedarf an und zeigt die echte Version; `.gitattributes` erzwingt LF für die Hooks.
- **Docker-Produktions-Image**: Multi-Stage `Dockerfile` basierend auf `node:22-alpine` (Build) und `nginx:alpine` (Runtime).
- **Nginx SPA-Konfiguration**: `nginx.conf` mit SPA-Fallback-Routing (`try_files $uri $uri/ /index.html;`), Gzip-Kompression und Cache-Control-Headern für statische Assets.
- **CI/CD-Workflow**: GitHub Actions Release-Workflow (`.github/workflows/release.yml`) für automatisierte Multi-Arch-Builds (`linux/amd64`, `linux/arm64`) und GHCR-Push bei `v*`-Tags.
- **Unraid-Template**: Vollständiges XML-Template `unraid-template.xml` mit Port-Mapping 8088, Metadaten und zweisprachiger Dokumentation.
- **Multi-Icon-Architektur**: Universeller Icon-Resolver für Iconify-Sets (`solar`, `phosphor`, `lucide`, `tabler`) in `src/utils/iconSets.ts`.

#### 🔄 Refactorings & Optimierungen
- **Layout-Stabilität**: `scrollbar-gutter: stable both-edges` zur Vermeidung von Layout-Sprüngen bei dynamischen Inhalten, einheitliche KPI-Kartenhöhen und Trennlinien.
- **Zentrales Branding**: Konsistente Single Source of Truth in `src/branding.ts` mit `SushiFlux Develop` Autorenschaft (die Version kommt jetzt aus `virtual:app-version`, siehe Versionierung).
- **Code-Qualität**: Saubere TypeScript-Typen, 0 Fehler und 0 Warnungen im Build- und Oxlint-Durchlauf.
- **Unraid-Icon**: `unraid-template.xml` zeigt bei `<Icon>` jetzt auf `icon.png` (Unraid kann das bisherige Vite-Template-`favicon.svg` nicht darstellen und zeigte ein leeres Icon); das ungenutzte `public/favicon.svg` aus dem Vite-Template ist entfernt. Das PNG ist im öffentlichen `SplitFair_Unraid`-Repo veröffentlicht (`090e56c`), der dieselbe Template-Korrektur bekam.
- **Unraid-WebUI-Link**: `<WebUI>` nutzte `[PORT:8088]`, aber Unraids `[PORT:x]` ist der Container-Port (`DockerClient.php::getControlURL`, nur bei NAT-Mappings durch den Host-Port ersetzt). Auf `br0` gibt es kein Mapping, der Link zeigte daher auf den nicht existierenden Port 8088, während nginx auf 80 lauscht; jetzt `[PORT:80]`.
- **RC-Changelog**: `CHANGELOG.rc.md` auf ✨ Neu plus kurze Zusammenfassung reduziert (erster Kunden-Eintrag), drittes Aufteilungsmodell („Gleiches Restbudget") ergänzt, nicht belegbare WCAG-Aussage entfernt.

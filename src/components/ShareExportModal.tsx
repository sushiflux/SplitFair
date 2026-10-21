import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import type { CalculationResult, HouseholdScenario } from '../types';
import { BRANDING } from '../branding';
import { formatCurrency, formatPercent } from '../utils/calculations';
import { exportScenariosAsJSON, normalizeScenarios } from '../utils/storage';

interface ShareExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  scenario: HouseholdScenario;
  calculation: CalculationResult;
  allScenarios: HouseholdScenario[];
  onImportScenarios: (scenarios: HouseholdScenario[]) => void;
}

export const ShareExportModal: React.FC<ShareExportModalProps> = ({
  isOpen,
  onClose,
  scenario,
  calculation,
  allScenarios,
  onImportScenarios,
}) => {
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Nachrichtentext für WhatsApp, Messenger, E-Mail
  const shareMessage = [
    `📊 SplitFair Haushaltsaufteilung – ${scenario.name}`,
    `----------------------------------------`,
    `💰 Fixkosten gesamt: ${formatCurrency(calculation.totalExpenses)} / Monat`,
    `👥 Aufteilung:`,
    ...calculation.personResults.map(
      (r) =>
        `• ${r.person.name}: ${formatCurrency(r.finalShare)} (${formatPercent(r.sharePercentageOfTotal)}) | Freies Restbudget: ${formatCurrency(r.remainingBudget)}`
    ),
    ``,
    calculation.transfers.length > 0 ? `💳 Überweisungen für den Ausgleich:` : `✅ Alles bereits ausgeglichen!`,
    ...calculation.transfers.map(
      (t) => `👉 ${t.fromName} überweist ${formatCurrency(t.amount)} an ${t.toName}`
    ),
    ``,
    `Erstellt mit ${BRANDING.appName} ${BRANDING.copyrightText}`,
  ].join('\n');

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(shareMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0) {
          onImportScenarios(normalizeScenarios(parsed));
          setImportError(null);
          onClose();
        } else {
          setImportError('Ungültiges Datenformat. Die Datei muss eine Liste von Szenarien enthalten.');
        }
      } catch {
        setImportError('Fehler beim Lesen der JSON-Datei.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Icon icon="solar:share-bold-duotone" width="24" height="24" className="text-primary" />
            <h3 className="modal-title">Teilen, Drucken & Sichern</h3>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Modal schließen"
          >
            <Icon icon="solar:close-circle-bold" width="22" height="22" />
          </button>
        </div>

        <div className="modal-body">
          {/* Option 1: WhatsApp / Messenger Nachricht */}
          <div className="modal-option-box">
            <h4 className="option-title">
              <Icon icon="solar:chat-round-dots-bold-duotone" width="20" height="20" className="text-primary" />
              <span>Zusammenfassung kopieren (für WhatsApp, Telegram, Signal)</span>
            </h4>
            <div className="message-preview-box">
              <pre>{shareMessage}</pre>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleCopyMessage}>
              <Icon icon={copied ? 'solar:check-read-bold' : 'solar:copy-bold'} width="18" height="18" />
              <span>{copied ? 'In die Zwischenablage kopiert!' : 'Text kopieren'}</span>
            </button>
          </div>

          {/* Option 2: Druckversion */}
          <div className="modal-option-box">
            <h4 className="option-title">
              <Icon icon="solar:printer-bold-duotone" width="20" height="20" className="text-primary" />
              <span>Drucken & Kühlschrank-Zettel</span>
            </h4>
            <p className="option-desc">
              Erzeugt ein sauberes, kompaktes Dokument zum Ausdrucken oder als PDF-Speicherung.
            </p>
            <button type="button" className="btn btn-secondary" onClick={handlePrint}>
              <Icon icon="solar:printer-bold" width="18" height="18" />
              <span>Jetzt drucken / PDF</span>
            </button>
          </div>

          {/* Option 3: Backup JSON Export / Import */}
          <div className="modal-option-box">
            <h4 className="option-title">
              <Icon icon="solar:database-bold-duotone" width="20" height="20" className="text-primary" />
              <span>Daten-Sicherung (JSON Export & Import)</span>
            </h4>
            <div className="backup-actions-row">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => exportScenariosAsJSON(allScenarios)}
              >
                <Icon icon="solar:download-bold" width="18" height="18" />
                <span>Backup herunterladen</span>
              </button>

              <label className="btn btn-ghost file-upload-btn">
                <Icon icon="solar:upload-bold" width="18" height="18" />
                <span>Backup wiederherstellen</span>
                <input type="file" accept=".json" onChange={handleFileImport} className="visually-hidden" />
              </label>
            </div>
            {importError && <p className="error-text text-danger">{importError}</p>}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};

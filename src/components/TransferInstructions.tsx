import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import type { CalculationResult } from '../types';
import { formatCurrency } from '../utils/calculations';

interface TransferInstructionsProps {
  calculation: CalculationResult;
}

export const TransferInstructions: React.FC<TransferInstructionsProps> = ({ calculation }) => {
  const { transfers, jointTransfers, jointAccountTotal, privateExpensesTotal, personResults } = calculation;
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const hasJoint = jointAccountTotal > 0;
  const hasPrivateTransfers = transfers.length > 0;

  return (
    <div className="transfer-instructions-section card">
      <div className="section-header">
        <div className="section-title-wrap">
          <Icon icon="solar:card-transfer-bold-duotone" width="22" height="22" className="text-primary" />
          <h3 className="section-title">Zahlungsanweisungen & Ausgleich</h3>
        </div>
        <span className="badge badge-success">
          {hasJoint ? 'Inkl. Gemeinschaftskonto' : 'Direkte Ausgleichszahlung'}
        </span>
      </div>

      <p className="section-description">
        Hier siehst du genau, wer wie viel auf das gemeinsame Haushaltskonto überweisen muss bzw. welche Beträge untereinander ausgeglichen werden.
      </p>

      {/* A. Überweisungen aufs Gemeinschaftskonto */}
      {hasJoint && (
        <div className="transfer-group-block">
          <div className="group-header">
            <div className="group-title-wrap">
              <Icon icon="solar:buildings-bold-duotone" width="20" height="20" className="text-primary" />
              <h4 className="group-title">Überweisungen auf das Gemeinschaftskonto</h4>
            </div>
            <span className="group-badge">
              Bedarf: {formatCurrency(jointAccountTotal)} / Monat
            </span>
          </div>

          <div className="joint-transfers-grid">
            {jointTransfers.map((jt) => {
              const key = `joint-${jt.personId}`;
              const copyText = `Dauerauftrag Gemeinschaftskonto: ${jt.personName} überweist ${formatCurrency(jt.amount)} (Verwendungszweck: Fixkostenbeitrag)`;

              return (
                <div key={key} className="joint-transfer-item">
                  <div className="joint-item-left">
                    <span className="joint-dot" style={{ backgroundColor: jt.color }} />
                    <div>
                      <span className="joint-name">{jt.personName}</span>
                      <span className="joint-sub">zahlt monatlich per Dauerauftrag</span>
                    </div>
                  </div>

                  <div className="joint-item-right">
                    <strong className="joint-amount" style={{ color: jt.color }}>
                      {formatCurrency(jt.amount)}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleCopy(copyText, key)}
                      title="Betrag & Zweck kopieren"
                    >
                      <Icon
                        icon={copiedId === key ? 'solar:check-read-bold' : 'solar:copy-bold'}
                        width="15"
                        height="15"
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* B. Ausgleichszahlungen untereinander (für private Vorleistungen) */}
      {privateExpensesTotal > 0 && (
        <div className="transfer-group-block">
          <div className="group-header">
            <div className="group-title-wrap">
              <Icon icon="solar:user-bold-duotone" width="20" height="20" className="text-warning" />
              <h4 className="group-title">Ausgleich für privat vorgestreckte Kosten</h4>
            </div>
            <span className="group-badge">
              Privat bezahlt: {formatCurrency(privateExpensesTotal)}
            </span>
          </div>

          {!hasPrivateTransfers ? (
            <div className="settled-mini-box">
              <Icon icon="solar:check-circle-bold" width="18" height="18" className="text-success" />
              <span>Alle privaten Zahlungen sind bereits perfekt ausgeglichen.</span>
            </div>
          ) : (
            <div className="transfers-cards-grid">
              {transfers.map((t, idx) => {
                const transferKey = `${t.fromPersonId}-${t.toPersonId}-${idx}`;
                const copyText = `${t.fromName} an ${t.toName}: ${formatCurrency(t.amount)} (Ausgleich Fixkosten)`;

                return (
                  <div key={transferKey} className="transfer-card-compact">
                    <div className="transfer-flow-compact">
                      <div className="transfer-role">
                        <span className="role-sub">Überweist:</span>
                        <strong className="role-name">{t.fromName}</strong>
                      </div>

                      <div className="transfer-middle">
                        <span className="transfer-amount-pill-compact">
                          {formatCurrency(t.amount)}
                        </span>
                        <Icon icon="solar:arrow-right-bold" width="16" height="16" className="text-primary" />
                      </div>

                      <div className="transfer-role">
                        <span className="role-sub">Erhält:</span>
                        <strong className="role-name">{t.toName}</strong>
                      </div>
                    </div>

                    <div className="transfer-compact-footer">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleCopy(copyText, transferKey)}
                      >
                        <Icon
                          icon={copiedId === transferKey ? 'solar:check-read-bold' : 'solar:copy-bold'}
                          width="14"
                          height="14"
                        />
                        <span>{copiedId === transferKey ? 'Kopiert' : 'Kopieren'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Kompakte Kontostände */}
      <div className="paid-balances-summary">
        <span className="summary-title">Vorleistungen:</span>
        <div className="paid-badges-row">
          {personResults.map((r) => (
            <div key={r.person.id} className="paid-badge-item">
              <span className="paid-dot" style={{ backgroundColor: r.person.color }} />
              <span className="paid-person">{r.person.name}:</span>
              <span className="paid-val">{formatCurrency(r.alreadyPaidAmount)} privat gezahlt</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

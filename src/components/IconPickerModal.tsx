import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import type { IconSetId } from '../types';
import {
  AVAILABLE_ICON_SETS,
  getIconPoolForSet,
  detectIconSet,
  convertIconToSet,
} from '../utils/iconSets';

const EXPENSE_COLOR_PALETTE = [
  '#3b82f6', // Blau
  '#10b981', // Grün
  '#f59e0b', // Gelb/Gold
  '#ef4444', // Rot
  '#ec4899', // Pink
  '#8b5cf6', // Violett
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#14b8a6', // Teal
  '#64748b', // Schiefer
];

interface IconPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentIcon: string;
  currentColor?: string;
  title: string;
  onSelect: (icon: string, color?: string) => void;
  activeSet?: IconSetId;
  onApplySetToAll?: (targetSet: IconSetId) => void;
}

export const IconPickerModal: React.FC<IconPickerModalProps> = ({
  isOpen,
  onClose,
  currentIcon,
  currentColor = '#3b82f6',
  title,
  onSelect,
  activeSet: initialActiveSet,
  onApplySetToAll,
}) => {
  const [selectedSet, setSelectedSet] = useState<IconSetId>(() => {
    return initialActiveSet || detectIconSet(currentIcon);
  });
  const [selectedIcon, setSelectedIcon] = useState(currentIcon);
  const [selectedColor, setSelectedColor] = useState(currentColor);
  const [activeGroup, setActiveGroup] = useState<string>('all');

  if (!isOpen) return null;

  const currentPool = getIconPoolForSet(selectedSet);

  const handleSelectSet = (newSet: IconSetId) => {
    setSelectedSet(newSet);
    // Automatisch das passende Äquivalent des aktuell gewählten Icons im neuen Set auswählen
    const mapped = convertIconToSet(selectedIcon, newSet);
    setSelectedIcon(mapped);
  };

  const handleApply = (icon: string, color: string) => {
    setSelectedIcon(icon);
    setSelectedColor(color);
    onSelect(icon, color);
    onClose();
  };

  const handleApplySetToAllExpenses = () => {
    if (onApplySetToAll) {
      onApplySetToAll(selectedSet);
    }
  };

  const filteredGroups = activeGroup === 'all'
    ? currentPool
    : currentPool.filter((g) => g.category === activeGroup);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card icon-picker-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="icon-picker-preview-box" style={{ color: selectedColor, backgroundColor: `${selectedColor}20` }}>
              <Icon icon={selectedIcon} width="24" height="24" />
            </div>
            <div>
              <h3 className="modal-title">Icon & Farbe anpassen</h3>
              <span className="modal-subtitle">Für Posten: <strong>{title}</strong></span>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={onClose} title="Schließen">
            <Icon icon="solar:close-circle-bold" width="20" height="20" />
          </button>
        </div>

        {/* Icon-Set-Auswahl (Konsistente Icon-Familien – niemals gemischte Sets!) */}
        <div className="picker-section-block">
          <div className="picker-section-header-row">
            <span className="picker-section-label">Icon-Set (Designstil):</span>
            {onApplySetToAll && (
              <button
                type="button"
                className="btn-set-all-link"
                onClick={handleApplySetToAllExpenses}
                title="Alle bestehenden Fixkosten im Haushalt einheitlich auf dieses Set umstellen"
              >
                <Icon icon="solar:magic-stick-3-bold" width="13" height="13" />
                <span>Auf alle Posten anwenden</span>
              </button>
            )}
          </div>
          <div className="picker-set-tabs">
            {AVAILABLE_ICON_SETS.map((set) => {
              const isCurrent = selectedSet === set.id;
              return (
                <button
                  key={set.id}
                  type="button"
                  className={`picker-set-card-btn ${isCurrent ? 'active' : ''}`}
                  onClick={() => handleSelectSet(set.id)}
                  title={set.description}
                >
                  <div className="set-card-icon">
                    <Icon icon={set.previewIcon} width="16" height="16" />
                  </div>
                  <div className="set-card-info">
                    <span className="set-card-title">{set.name}</span>
                    <span className="set-card-badge">{set.badge}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Farbauswahl (Color-Pool) */}
        <div className="picker-section-block">
          <span className="picker-section-label">Akzentfarbe:</span>
          <div className="picker-colors-row">
            {EXPENSE_COLOR_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                className={`picker-color-dot ${c === selectedColor ? 'active' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => setSelectedColor(c)}
                title={c}
              />
            ))}
          </div>
        </div>

        {/* Kategoriefilter für Icons */}
        <div className="picker-category-tabs">
          <button
            type="button"
            className={`picker-cat-tab ${activeGroup === 'all' ? 'active' : ''}`}
            onClick={() => setActiveGroup('all')}
          >
            Alle
          </button>
          {currentPool.map((g) => (
            <button
              key={g.category}
              type="button"
              className={`picker-cat-tab ${activeGroup === g.category ? 'active' : ''}`}
              onClick={() => setActiveGroup(g.category)}
            >
              {g.category}
            </button>
          ))}
        </div>

        {/* Icon-Grid (Pool des gewählten Sets) */}
        <div className="picker-icons-scroll-area">
          {filteredGroups.map((group) => (
            <div key={group.category} className="picker-group-block">
              <span className="picker-group-title">{group.category}</span>
              <div className="picker-icons-grid">
                {group.icons.map((item) => {
                  const isSelected = selectedIcon === item.icon;
                  return (
                    <button
                      key={item.icon}
                      type="button"
                      className={`picker-icon-btn ${isSelected ? 'active' : ''}`}
                      onClick={() => handleApply(item.icon, selectedColor)}
                      title={item.name}
                      style={{ color: isSelected ? selectedColor : undefined }}
                    >
                      <Icon icon={item.icon} width="22" height="22" />
                      <span className="picker-icon-name">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleApply(selectedIcon, selectedColor)}
          >
            <Icon icon="solar:check-circle-bold" width="16" height="16" />
            <span>Übernehmen</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default IconPickerModal;

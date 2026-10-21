import React from 'react';
import { Icon } from '@iconify/react';
import type { SplitModel } from '../types';
import { SPLIT_MODEL_LABELS } from '../utils/splitModels';

interface ModelOverrideNoteProps {
  model: SplitModel;
  onChangeModel: (model: SplitModel) => void;
}

/** Tells that the rules of the single fixed costs are ignored as long as an "all positions" model is active */
export const ModelOverrideNote: React.FC<ModelOverrideNoteProps> = ({ model, onChangeModel }) => {
  if (model === 'configured') return null;

  return (
    <div className="model-override-note" role="status">
      <Icon icon="solar:info-circle-bold" width="18" height="18" className="text-warning" />
      <span>
        Aktiv ist <strong>{SPLIT_MODEL_LABELS[model]} für alle Posten</strong>. Die Regeln der einzelnen Fixkosten
        (z. B. 100 % Person oder 50:50) werden dabei ignoriert.
      </span>
      <button type="button" className="btn btn-outline btn-sm" onClick={() => onChangeModel('configured')}>
        Zur aktuellen Konfiguration
      </button>
    </div>
  );
};

export default ModelOverrideNote;

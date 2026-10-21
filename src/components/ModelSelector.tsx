import React from 'react';
import { Icon } from '@iconify/react';
import type { SplitModel } from '../types';

interface ModelSelectorProps {
  currentModel: SplitModel;
  onChangeModel: (model: SplitModel) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({ currentModel, onChangeModel }) => {
  const models: { id: SplitModel; label: string; icon: string }[] = [
    {
      id: 'all_proportional',
      label: 'Fair nach Netto',
      icon: 'solar:scale-bold',
    },
    {
      id: 'all_equal',
      label: '50:50 (Gleiche Teile)',
      icon: 'solar:users-group-two-rounded-bold',
    },
    {
      id: 'all_equal_pocket',
      label: 'Gleiches Restbudget',
      icon: 'solar:wallet-money-bold',
    },
  ];

  return (
    <div className="model-segmented-control" role="group" aria-label="Aufteilungsmodell wählen">
      {models.map((m) => {
        const isActive = currentModel === m.id;
        return (
          <button
            key={m.id}
            type="button"
            className={`model-segment-btn ${isActive ? 'active' : ''}`}
            onClick={() => onChangeModel(m.id)}
          >
            <Icon icon={m.icon} width="15" height="15" />
            <span>{m.label}</span>
          </button>
        );
      })}
    </div>
  );
};

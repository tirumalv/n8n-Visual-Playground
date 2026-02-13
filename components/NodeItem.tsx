import React from 'react';
import { NODE_TYPES } from '../constants';
import { NodeType } from '../types';

interface NodeItemProps {
  type: NodeType;
  onDragStart: (e: React.DragEvent, type: NodeType) => void;
}

export const NodeItem: React.FC<NodeItemProps> = ({ type, onDragStart }) => {
  const config = NODE_TYPES[type];
  const Icon = config.icon;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, type)}
      className="flex items-center gap-3 p-3 bg-[#2d2d2d] rounded-md cursor-grab hover:bg-[#383838] transition-colors border border-transparent hover:border-gray-600 mb-2"
    >
      <div 
        className="w-8 h-8 rounded flex items-center justify-center shrink-0"
        style={{ backgroundColor: `${config.color}20`, color: config.color }}
      >
        <Icon size={18} />
      </div>
      <div>
        <div className="text-sm font-medium text-gray-200">{config.label}</div>
        <div className="text-xs text-gray-500">{config.description}</div>
      </div>
    </div>
  );
};

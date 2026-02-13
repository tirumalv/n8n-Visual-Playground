import React from 'react';
import { NODE_TYPES } from '../constants';
import { Node } from '../types';
import { X } from 'lucide-react';

interface CanvasNodeProps {
  node: Node;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  latestResult?: any;
}

export const CanvasNode: React.FC<CanvasNodeProps> = ({ 
  node, 
  isSelected, 
  onSelect, 
  onDelete, 
  onMouseDown,
  latestResult
}) => {
  const config = NODE_TYPES[node.type];
  const Icon = config.icon;

  return (
    <div
      className={`absolute w-60 rounded-lg shadow-lg backdrop-blur-sm transition-all duration-200 group
        ${isSelected ? 'ring-2 ring-blue-500 z-10' : 'hover:ring-1 hover:ring-gray-500 z-0'}
      `}
      style={{
        left: node.position.x,
        top: node.position.y,
        backgroundColor: '#242424',
        border: '1px solid #3d3d3d'
      }}
      onMouseDown={(e) => onMouseDown(e, node.id)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.id);
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-[#333]">
        <div className="flex items-center gap-2">
          <div 
             className="w-6 h-6 rounded flex items-center justify-center"
             style={{ backgroundColor: config.color }}
          >
            <Icon size={14} className="text-white" />
          </div>
          <span className="font-semibold text-sm text-gray-200">{node.data.label}</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(node.id);
          }}
          className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X size={14} />
        </button>
      </div>

      {/* Body */}
      <div className="p-3 text-xs text-gray-400">
        {latestResult ? (
           <div className="bg-[#111] p-2 rounded text-green-400 font-mono truncate">
             Last run: Success
           </div>
        ) : (
          <div>{node.data.description}</div>
        )}
      </div>

      {/* Connection Points */}
      <div className="absolute top-1/2 -left-1 w-2 h-2 bg-gray-400 rounded-full hover:bg-white cursor-crosshair -translate-y-1/2" title="Input" />
      <div className="absolute top-1/2 -right-1 w-2 h-2 bg-gray-400 rounded-full hover:bg-white cursor-crosshair -translate-y-1/2" title="Output" />
    </div>
  );
};

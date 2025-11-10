import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface DecisionNodeData {
  label: string;
  condition?: string;
}

function DecisionNode({ data }: NodeProps<DecisionNodeData>) {
  return (
    <div className="relative">
      {/* Input handle at the top */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-yellow-700 !border-2 !border-white"
      />
      
      {/* Diamond shape using CSS transform */}
      <div className="w-32 h-32 bg-yellow-400 border-4 border-yellow-500 shadow-lg transform rotate-45 flex items-center justify-center">
        <div className="transform -rotate-45 text-center px-2">
          <div className="text-gray-800 font-semibold text-sm mb-1">
            {data.label}
          </div>
          {data.condition && (
            <div className="text-gray-700 text-xs">
              {data.condition}
            </div>
          )}
        </div>
      </div>
      
      {/* Multiple output handles for different decision paths */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="!w-3 !h-3 !bg-yellow-700 !border-2 !border-white"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-3 !h-3 !bg-yellow-700 !border-2 !border-white"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        className="!w-3 !h-3 !bg-yellow-700 !border-2 !border-white"
      />
    </div>
  );
}

export default memo(DecisionNode);

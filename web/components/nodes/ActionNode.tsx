import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface ActionNodeData {
  label: string;
  description?: string;
}

function ActionNode({ data }: NodeProps<ActionNodeData>) {
  return (
    <div className="relative">
      {/* Input handle at the top */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-blue-700 !border-2 !border-white"
      />
      
      <div className="min-w-[160px] max-w-[240px] bg-blue-500 border-4 border-blue-600 rounded-lg shadow-lg p-4">
        <div className="text-white font-semibold text-sm mb-1">
          {data.label}
        </div>
        {data.description && (
          <div className="text-blue-100 text-xs">
            {data.description}
          </div>
        )}
      </div>
      
      {/* Output handle at the bottom */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-blue-700 !border-2 !border-white"
      />
    </div>
  );
}

export default memo(ActionNode);

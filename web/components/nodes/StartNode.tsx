import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface StartNodeData {
  label: string;
}

function StartNode({ data }: NodeProps<StartNodeData>) {
  return (
    <div className="relative">
      <div className="flex items-center justify-center w-24 h-24 rounded-full bg-green-500 border-4 border-green-600 shadow-lg">
        <span className="text-white font-semibold text-sm text-center px-2">
          {data.label}
        </span>
      </div>
      
      {/* Output handle at the bottom */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-green-700 !border-2 !border-white"
      />
    </div>
  );
}

export default memo(StartNode);

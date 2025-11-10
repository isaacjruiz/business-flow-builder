import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface EndNodeData {
  label: string;
}

function EndNode({ data }: NodeProps<EndNodeData>) {
  return (
    <div className="relative">
      {/* Input handle at the top */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-red-700 !border-2 !border-white"
      />
      
      <div className="flex items-center justify-center w-24 h-24 rounded-full bg-red-500 border-4 border-red-600 shadow-lg">
        <span className="text-white font-semibold text-sm text-center px-2">
          {data.label}
        </span>
      </div>
    </div>
  );
}

export default memo(EndNode);

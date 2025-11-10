import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface CustomNodeData {
  label: string;
  description?: string;
  color?: string;
  shape?: 'rectangle' | 'rounded' | 'circle';
  icon?: string;
}

function CustomNode({ data }: NodeProps<CustomNodeData>) {
  const bgColor = data.color || 'bg-purple-500';
  const borderColor = data.color ? `border-${data.color}-600` : 'border-purple-600';
  
  const shapeClasses = {
    rectangle: 'rounded-none',
    rounded: 'rounded-lg',
    circle: 'rounded-full'
  };
  
  const shape = data.shape || 'rounded';
  
  return (
    <div className="relative">
      {/* Input handle at the top */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-purple-700 !border-2 !border-white"
      />
      
      <div className={`min-w-[160px] max-w-[240px] ${bgColor} border-4 ${borderColor} ${shapeClasses[shape]} shadow-lg p-4`}>
        {data.icon && (
          <div className="text-2xl mb-2 text-center">
            {data.icon}
          </div>
        )}
        <div className="text-white font-semibold text-sm mb-1 text-center">
          {data.label}
        </div>
        {data.description && (
          <div className="text-white text-opacity-90 text-xs text-center">
            {data.description}
          </div>
        )}
      </div>
      
      {/* Output handle at the bottom */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-purple-700 !border-2 !border-white"
      />
      
      {/* Additional side handles for flexibility */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!w-3 !h-3 !bg-purple-700 !border-2 !border-white"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        className="!w-3 !h-3 !bg-purple-700 !border-2 !border-white"
      />
    </div>
  );
}

export default memo(CustomNode);

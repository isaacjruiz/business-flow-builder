'use client';

import { useState, useEffect } from 'react';
import { useDiagramStore } from '@/store/diagramStore';
import { useToastStore } from '@/store/toastStore';

export default function NodePropertiesPanel() {
  const { nodes, selectedNode, updateNode, deleteNode, setSelectedNode } = useDiagramStore();
  const { addToast } = useToastStore();

  const [label, setLabel] = useState('');
  const [nodeType, setNodeType] = useState<'start' | 'end' | 'action' | 'decision' | 'custom'>('action');

  const currentNode = nodes.find((n) => n.id === selectedNode);

  useEffect(() => {
    if (currentNode) {
      setLabel(currentNode.label);
      setNodeType(currentNode.type);
    }
  }, [currentNode]);

  if (!currentNode) {
    return (
      <div className="bg-white rounded-lg shadow-md p-3">
        <div className="text-center text-gray-500 py-3">
          <svg className="w-8 h-8 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
          </svg>
          <p className="text-xs">Selecciona un nodo</p>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    if (!label.trim()) {
      addToast('El nombre del nodo no puede estar vacío', 'error');
      return;
    }

    updateNode(currentNode.id, {
      label: label.trim(),
      type: nodeType,
    });

    addToast('Nodo actualizado', 'success');
  };

  const handleDelete = () => {
    if (confirm(`¿Estás seguro de eliminar el nodo "${currentNode.label}"?`)) {
      deleteNode(currentNode.id);
      addToast('Nodo eliminado', 'success');
      setSelectedNode(null);
    }
  };

  const handleClose = () => {
    setSelectedNode(null);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900">Propiedades del Nodo</h3>
        <button
          onClick={handleClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          title="Cerrar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Node ID */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          ID del Nodo
        </label>
        <input
          type="text"
          value={currentNode.id}
          disabled
          className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg text-gray-500"
        />
      </div>

      {/* Node Type */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Tipo de Nodo
        </label>
        <select
          value={nodeType}
          onChange={(e) => setNodeType(e.target.value as any)}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="start">Inicio</option>
          <option value="action">Acción</option>
          <option value="decision">Decisión</option>
          <option value="end">Fin</option>
          <option value="custom">Personalizado</option>
        </select>
      </div>

      {/* Node Label */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Etiqueta
        </label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Nombre del nodo"
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Position */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Posición X
          </label>
          <input
            type="number"
            value={Math.round(currentNode.position.x)}
            disabled
            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg text-gray-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Posición Y
          </label>
          <input
            type="number"
            value={Math.round(currentNode.position.y)}
            disabled
            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg text-gray-500"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-3 border-t border-gray-200">
        <button
          onClick={handleSave}
          className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          Guardar
        </button>
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
          title="Eliminar nodo"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Help Text */}
      <div className="pt-3 border-t border-gray-200">
        <div className="text-xs text-gray-500 space-y-1">
          <p>💡 <strong>Tips:</strong></p>
          <p>• Arrastra el nodo para moverlo</p>
          <p>• Presiona <kbd className="px-1 py-0.5 bg-gray-100 rounded">Delete</kbd> para eliminar</p>
          <p>• Arrastra desde un puerto para conectar</p>
        </div>
      </div>
    </div>
  );
}

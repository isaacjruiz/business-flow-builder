'use client';

import { useState } from 'react';
import { useDiagramStore } from '@/store/diagramStore';
import { useToastStore } from '@/store/toastStore';

export default function NodeToolbar() {
  const { nodes, addNode } = useDiagramStore();
  const { addToast } = useToastStore();
  const [isOpen, setIsOpen] = useState(false);

  const handleAddNode = (type: 'start' | 'end' | 'action' | 'decision' | 'custom') => {
    // Generate unique ID
    const nodeCount = nodes.length;
    const newId = `node-${Date.now()}`;

    // Calculate position (stagger nodes vertically)
    const yPosition = nodeCount * 150 + 100;
    const xPosition = 250;

    const nodeLabels = {
      start: 'Inicio',
      end: 'Fin',
      action: 'Nueva Acción',
      decision: 'Decisión',
      custom: 'Nodo Personalizado',
    };

    const newNode = {
      id: newId,
      type,
      label: nodeLabels[type],
      position: { x: xPosition, y: yPosition },
      data: {},
    };

    addNode(newNode);
    addToast(`Nodo "${nodeLabels[type]}" agregado`, 'success');
    setIsOpen(false); // Close dropdown after adding
  };

  return (
    <div className="relative">
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white rounded-lg shadow-md px-4 py-2 flex items-center gap-2 hover:bg-gray-50 transition-colors"
      >
        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        <span className="text-sm font-medium text-gray-700">Agregar Nodo</span>
        <svg
          className={`w-4 h-4 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-lg p-2 space-y-1 z-50 min-w-[200px]">
            <button
              onClick={() => handleAddNode('start')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-green-50 text-green-700 rounded-lg transition-colors"
              title="Agregar nodo de inicio"
            >
              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
              </div>
              <span>Inicio</span>
            </button>

            <button
              onClick={() => handleAddNode('action')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-blue-50 text-blue-700 rounded-lg transition-colors"
              title="Agregar nodo de acción"
            >
              <div className="w-5 h-5 rounded bg-blue-500 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                </svg>
              </div>
              <span>Acción</span>
            </button>

            <button
              onClick={() => handleAddNode('decision')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-yellow-50 text-yellow-700 rounded-lg transition-colors"
              title="Agregar nodo de decisión"
            >
              <div className="w-5 h-5 rotate-45 bg-yellow-500 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white -rotate-45" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
              </div>
              <span>Decisión</span>
            </button>

            <button
              onClick={() => handleAddNode('end')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-red-50 text-red-700 rounded-lg transition-colors"
              title="Agregar nodo de fin"
            >
              <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                </svg>
              </div>
              <span>Fin</span>
            </button>

            <button
              onClick={() => handleAddNode('custom')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-purple-50 text-purple-700 rounded-lg transition-colors"
              title="Agregar nodo personalizado"
            >
              <div className="w-5 h-5 rounded bg-purple-500 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M11 17a1 1 0 001.447.894l4-2A1 1 0 0017 15V9.236a1 1 0 00-1.447-.894l-4 2a1 1 0 00-.553.894V17zM15.211 6.276a1 1 0 000-1.788l-4.764-2.382a1 1 0 00-.894 0L4.789 4.488a1 1 0 000 1.788l4.764 2.382a1 1 0 00.894 0l4.764-2.382zM4.447 8.342A1 1 0 003 9.236V15a1 1 0 00.553.894l4 2A1 1 0 009 17v-5.764a1 1 0 00-.553-.894l-4-2z" />
                </svg>
              </div>
              <span>Personalizado</span>
            </button>
          </div>

          {/* Click outside to close */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
        </>
      )}
    </div>
  );
}

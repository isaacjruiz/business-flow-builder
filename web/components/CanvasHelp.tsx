'use client';

import { useState, useEffect } from 'react';

export default function CanvasHelp() {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if user has seen the help before
    const hasSeenHelp = localStorage.getItem('canvas-help-dismissed');
    if (!hasSeenHelp) {
      setIsVisible(true);
    } else {
      setIsDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('canvas-help-dismissed', 'true');
    setIsVisible(false);
    setIsDismissed(true);
  };

  const handleShow = () => {
    setIsVisible(true);
  };

  if (isDismissed && !isVisible) {
    return (
      <button
        onClick={handleShow}
        className="fixed bottom-4 left-4 z-10 p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        title="Mostrar ayuda"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
    );
  }

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            🎨 Cómo usar el Canvas
          </h2>
          <button
            onClick={handleDismiss}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Section 1 */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">1</span>
              Agregar Nodos Manualmente
            </h3>
            <p className="text-gray-700 ml-8">
              Usa el <strong>panel de herramientas</strong> en la esquina superior derecha para agregar nodos:
            </p>
            <ul className="list-disc list-inside ml-12 mt-2 space-y-1 text-gray-600">
              <li><span className="text-green-600">●</span> <strong>Inicio:</strong> Punto de entrada del flujo</li>
              <li><span className="text-blue-600">■</span> <strong>Acción:</strong> Tareas o procesos</li>
              <li><span className="text-yellow-600">◆</span> <strong>Decisión:</strong> Bifurcaciones (Sí/No)</li>
              <li><span className="text-red-600">●</span> <strong>Fin:</strong> Punto de salida</li>
              <li><span className="text-purple-600">■</span> <strong>Personalizado:</strong> Cualquier otro tipo</li>
            </ul>
          </div>

          {/* Section 2 */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">2</span>
              Conectar Nodos
            </h3>
            <p className="text-gray-700 ml-8">
              Para crear conexiones entre nodos:
            </p>
            <ul className="list-disc list-inside ml-12 mt-2 space-y-1 text-gray-600">
              <li>Arrastra desde el <strong>borde de un nodo</strong> hacia otro nodo</li>
              <li>Suelta cuando veas el nodo destino resaltado</li>
              <li>La conexión se creará automáticamente</li>
            </ul>
          </div>

          {/* Section 3 */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">3</span>
              Editar Nodos
            </h3>
            <p className="text-gray-700 ml-8">
              Haz clic en un nodo para ver el <strong>panel de propiedades</strong> en la esquina inferior derecha:
            </p>
            <ul className="list-disc list-inside ml-12 mt-2 space-y-1 text-gray-600">
              <li>Cambia el <strong>tipo</strong> de nodo</li>
              <li>Edita la <strong>etiqueta</strong> (nombre)</li>
              <li>Elimina el nodo con el botón rojo</li>
            </ul>
          </div>

          {/* Section 4 */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">4</span>
              Usar el Chatbot
            </h3>
            <p className="text-gray-700 ml-8">
              También puedes crear diagramas con lenguaje natural en el chat:
            </p>
            <ul className="list-disc list-inside ml-12 mt-2 space-y-1 text-gray-600">
              <li>"Crea un flujo con inicio, registro y fin"</li>
              <li>"Agrega un nodo de decisión después del registro"</li>
              <li>"Conecta el inicio con el registro"</li>
              <li>"Elimina el nodo de validación"</li>
            </ul>
          </div>

          {/* Section 5 */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">5</span>
              Atajos de Teclado
            </h3>
            <div className="ml-8 grid grid-cols-2 gap-3 mt-2">
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">Delete</kbd>
                <span className="text-sm text-gray-600">Eliminar seleccionado</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">Shift</kbd>
                <span className="text-sm text-gray-600">Selección múltiple</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">Scroll</kbd>
                <span className="text-sm text-gray-600">Zoom</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">Drag</kbd>
                <span className="text-sm text-gray-600">Mover canvas</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end">
          <button
            onClick={handleDismiss}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            ¡Entendido!
          </button>
        </div>
      </div>
    </div>
  );
}

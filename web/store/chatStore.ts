import { create } from 'zustand';
import { useDiagramStore } from './diagramStore';
import { useToastStore } from './toastStore';
import { useConfirmStore } from './confirmStore';
import { handleAPICall, APIError, getUserFriendlyErrorMessage } from '@/lib/errorHandler';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface DiagramUpdate {
  nodes_to_add?: any[];
  nodes_to_update?: any[];
  nodes_to_delete?: string[];
  edges_to_add?: any[];
  edges_to_update?: any[];
  edges_to_delete?: string[];
}

interface ChatResponse {
  message: string;
  diagram_updates: DiagramUpdate;
  action: 'create' | 'update' | 'delete' | 'clarify';
}

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  currentSessionId: string | null;
  lastFailedMessage: string | null;
  sendMessage: (content: string) => Promise<void>;
  retryLastMessage: () => Promise<void>;
  loadMessages: (messages: Message[]) => void;
  setSession: (sessionId: string) => void;
  clearMessages: () => void;
  addMessage: (message: Message) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isLoading: false,
  currentSessionId: null,
  lastFailedMessage: null,

  sendMessage: async (content: string) => {
    const { currentSessionId } = get();
    
    if (!currentSessionId) {
      useToastStore.getState().addToast('No hay sesión activa', 'error');
      return;
    }

    // Add user message optimistically
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true,
      lastFailedMessage: null,
    }));

    try {
      // Get current diagram state
      const diagramState = useDiagramStore.getState();
      const currentDiagram = {
        nodes: diagramState.nodes,
        edges: diagramState.edges,
      };

      // Get auth token
      const token = localStorage.getItem('auth-storage');
      let authToken = '';
      
      if (token) {
        try {
          const parsed = JSON.parse(token);
          authToken = parsed.state?.token || '';
        } catch (e) {
          console.error('Error parsing token:', e);
        }
      }

      // Call API with error handling
      const data = await handleAPICall<ChatResponse>(async () => {
        return fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4005'}/api/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            session_id: currentSessionId,
            message: content,
            current_diagram: currentDiagram,
          }),
        });
      });

      // Add assistant message
      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        isLoading: false,
      }));

      // Apply diagram updates
      const { diagram_updates } = data;
      
      // Check if there are nodes to delete and show confirmation
      if (diagram_updates.nodes_to_delete && diagram_updates.nodes_to_delete.length > 0) {
        const nodesToDelete = diagram_updates.nodes_to_delete;
        const nodeLabels = nodesToDelete
          .map((id) => {
            const node = diagramState.nodes.find((n) => n.id === id);
            return node ? node.label : id;
          })
          .join(', ');

        // Store the updates to apply after confirmation
        const applyUpdates = () => {
          // Apply all updates including deletions
          if (diagram_updates.nodes_to_add) {
            diagram_updates.nodes_to_add.forEach((node) => {
              diagramState.addNode(node);
            });
          }

          if (diagram_updates.nodes_to_update) {
            diagram_updates.nodes_to_update.forEach((node) => {
              diagramState.updateNode(node.id, node);
            });
          }

          if (diagram_updates.nodes_to_delete) {
            diagram_updates.nodes_to_delete.forEach((id) => {
              diagramState.deleteNode(id);
            });
          }

          if (diagram_updates.edges_to_add) {
            diagram_updates.edges_to_add.forEach((edge) => {
              diagramState.addEdge(edge);
            });
          }

          if (diagram_updates.edges_to_update) {
            diagram_updates.edges_to_update.forEach((edge) => {
              diagramState.updateEdge(edge.id, edge);
            });
          }

          if (diagram_updates.edges_to_delete) {
            diagram_updates.edges_to_delete.forEach((id) => {
              diagramState.deleteEdge(id);
            });
          }

          useToastStore.getState().addToast('Cambios aplicados al diagrama', 'success');
        };

        // Show confirmation dialog
        useConfirmStore.getState().showConfirm({
          title: 'Confirmar eliminación de nodos',
          message: `Se eliminarán los siguientes nodos:\n\n${nodeLabels}\n\n¿Deseas continuar?`,
          confirmLabel: 'Eliminar',
          cancelLabel: 'Cancelar',
          variant: 'danger',
          onConfirm: applyUpdates,
          onCancel: () => {
            useToastStore.getState().addToast('Cambios cancelados', 'info');
          },
        });
      } else {
        // No deletions, apply updates directly
        if (diagram_updates.nodes_to_add) {
          diagram_updates.nodes_to_add.forEach((node) => {
            diagramState.addNode(node);
          });
        }

        if (diagram_updates.nodes_to_update) {
          diagram_updates.nodes_to_update.forEach((node) => {
            diagramState.updateNode(node.id, node);
          });
        }

        if (diagram_updates.edges_to_add) {
          diagram_updates.edges_to_add.forEach((edge) => {
            diagramState.addEdge(edge);
          });
        }

        if (diagram_updates.edges_to_update) {
          diagram_updates.edges_to_update.forEach((edge) => {
            diagramState.updateEdge(edge.id, edge);
          });
        }

        if (diagram_updates.edges_to_delete) {
          diagram_updates.edges_to_delete.forEach((id) => {
            diagramState.deleteEdge(id);
          });
        }
      }

    } catch (error) {
      console.error('Error sending message:', error);
      
      let errorContent = 'Lo siento, hubo un error al procesar tu mensaje.';
      
      if (error instanceof APIError) {
        // Handle specific error categories
        if (error.category === 'server' && error.statusCode === 503) {
          // LLM service unavailable
          errorContent = 'El servicio de IA no está disponible en este momento. Por favor, intenta de nuevo más tarde.';
          useToastStore.getState().addToast('Servicio de IA no disponible', 'error');
        } else if (error.category === 'authentication') {
          errorContent = 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
          useToastStore.getState().addToast('Sesión expirada', 'error');
          // Redirect to login after a delay
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        } else if (error.category === 'validation') {
          errorContent = 'La respuesta del asistente no es válida. Por favor, intenta reformular tu mensaje.';
          useToastStore.getState().addToast('Respuesta inválida del asistente', 'warning');
        } else if (error.category === 'network') {
          errorContent = 'No se pudo conectar al servidor. Verifica tu conexión a internet.';
          useToastStore.getState().addToast('Error de conexión', 'error');
        } else {
          errorContent = getUserFriendlyErrorMessage(error);
          useToastStore.getState().addToast(getUserFriendlyErrorMessage(error), 'error');
        }
      } else {
        useToastStore.getState().addToast('Error inesperado', 'error');
      }
      
      // Add error message to chat
      const errorMessage: Message = {
        id: `msg-${Date.now()}-error`,
        role: 'assistant',
        content: errorContent,
        timestamp: new Date(),
      };

      set((state) => ({
        messages: [...state.messages, errorMessage],
        isLoading: false,
        lastFailedMessage: content, // Store for retry
      }));
    }
  },

  retryLastMessage: async () => {
    const { lastFailedMessage } = get();
    if (lastFailedMessage) {
      await get().sendMessage(lastFailedMessage);
    }
  },

  loadMessages: (messages: Message[]) => {
    set({ messages });
  },

  setSession: (sessionId: string) => {
    set({ currentSessionId: sessionId });
  },

  clearMessages: () => {
    set({ messages: [] });
  },

  addMessage: (message: Message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },
}));

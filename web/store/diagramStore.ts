import { create } from 'zustand';

export interface Node {
  id: string;
  type: 'start' | 'end' | 'action' | 'decision' | 'custom';
  label: string;
  position: { x: number; y: number };
  data: Record<string, any>;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: 'default' | 'conditional';
}

interface DiagramState {
  nodes: Node[];
  edges: Edge[];
  selectedNode: string | null;
  diagramId: string | null;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  addNode: (node: Node) => void;
  updateNode: (id: string, updates: Partial<Node>) => void;
  deleteNode: (id: string) => void;
  addEdge: (edge: Edge) => void;
  updateEdge: (id: string, updates: Partial<Edge>) => void;
  deleteEdge: (id: string) => void;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  setSelectedNode: (id: string | null) => void;
  setDiagramId: (id: string | null) => void;
  setSaveStatus: (status: 'idle' | 'saving' | 'saved' | 'error') => void;
  clearDiagram: () => void;
  saveDiagram: () => Promise<void>;
}

// Debounce timer reference
let saveTimer: NodeJS.Timeout | null = null;

export const useDiagramStore = create<DiagramState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNode: null,
  diagramId: null,
  saveStatus: 'idle',

  addNode: (node: Node) => {
    set((state) => ({
      nodes: [...state.nodes, node],
    }));
    // Trigger autosave after adding node
    get().saveDiagram();
  },

  updateNode: (id: string, updates: Partial<Node>) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === id ? { ...node, ...updates } : node
      ),
    }));
    // Trigger autosave after updating node
    get().saveDiagram();
  },

  deleteNode: (id: string) => {
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== id),
      edges: state.edges.filter(
        (edge) => edge.source !== id && edge.target !== id
      ),
      selectedNode: state.selectedNode === id ? null : state.selectedNode,
    }));
    // Trigger autosave after deleting node
    get().saveDiagram();
  },

  addEdge: (edge: Edge) => {
    set((state) => ({
      edges: [...state.edges, edge],
    }));
    // Trigger autosave after adding edge
    get().saveDiagram();
  },

  updateEdge: (id: string, updates: Partial<Edge>) => {
    set((state) => ({
      edges: state.edges.map((edge) =>
        edge.id === id ? { ...edge, ...updates } : edge
      ),
    }));
    // Trigger autosave after updating edge
    get().saveDiagram();
  },

  deleteEdge: (id: string) => {
    set((state) => ({
      edges: state.edges.filter((edge) => edge.id !== id),
    }));
    // Trigger autosave after deleting edge
    get().saveDiagram();
  },

  setNodes: (nodes: Node[]) => {
    set({ nodes });
  },

  setEdges: (edges: Edge[]) => {
    set({ edges });
  },

  setSelectedNode: (id: string | null) => {
    set({ selectedNode: id });
  },

  setDiagramId: (id: string | null) => {
    set({ diagramId: id });
  },

  setSaveStatus: (status: 'idle' | 'saving' | 'saved' | 'error') => {
    set({ saveStatus: status });
  },

  clearDiagram: () => {
    set({
      nodes: [],
      edges: [],
      selectedNode: null,
      diagramId: null,
      saveStatus: 'idle',
    });
  },

  saveDiagram: async () => {
    const state = get();
    
    // Don't save if there's no diagram ID
    if (!state.diagramId) {
      return;
    }

    // Clear existing timer
    if (saveTimer) {
      clearTimeout(saveTimer);
    }

    // Set up debounced save (3 seconds)
    saveTimer = setTimeout(async () => {
      try {
        // Set saving status
        set({ saveStatus: 'saving' });

        // Get auth token
        const token = localStorage.getItem('auth-storage');
        let authToken = '';
        
        if (token) {
          try {
            const parsed = JSON.parse(token);
            authToken = parsed.state?.token || '';
          } catch (e) {
            console.error('Error parsing token:', e);
            set({ saveStatus: 'error' });
            return;
          }
        }

        // Call API to save diagram
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4005'}/api/diagrams/${state.diagramId}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authToken}`,
            },
            body: JSON.stringify({
              nodes: state.nodes,
              edges: state.edges,
              change_description: 'Autosave',
            }),
          }
        );

        if (!response.ok) {
          throw new Error('Failed to save diagram');
        }

        // Set saved status
        set({ saveStatus: 'saved' });

        // Reset to idle after 2 seconds
        setTimeout(() => {
          set({ saveStatus: 'idle' });
        }, 2000);

      } catch (error) {
        console.error('Error saving diagram:', error);
        set({ saveStatus: 'error' });
        
        // Reset to idle after 3 seconds
        setTimeout(() => {
          set({ saveStatus: 'idle' });
        }, 3000);
      }
    }, 3000); // 3 second debounce
  },
}));

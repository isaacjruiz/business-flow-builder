import { useChatStore, useDiagramStore, useToastStore } from '@/store';
import { handleAPICall, APIError, getUserFriendlyErrorMessage } from './errorHandler';

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4005';

interface Session {
  id: string;
  user_id: number;
  name: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

interface SessionDetail {
  session: Session;
  messages: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
  }>;
  diagram: {
    id: string;
    nodes: any[];
    edges: any[];
  } | null;
}

function getAuthToken(): string {
  const token = localStorage.getItem('auth-storage');
  if (token) {
    try {
      const parsed = JSON.parse(token);
      return parsed.state?.token || '';
    } catch (e) {
      console.error('Error parsing token:', e);
    }
  }
  return '';
}

export async function fetchSessions(): Promise<Session[]> {
  const authToken = getAuthToken();
  
  try {
    const sessions = await handleAPICall<Session[]>(async () => {
      return fetch(`${API_URL}/api/sessions`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });
    });
    
    return sessions || [];
  } catch (error) {
    if (error instanceof APIError) {
      useToastStore.getState().addToast(getUserFriendlyErrorMessage(error), 'error');
    }
    throw error;
  }
}

export async function fetchSessionDetail(sessionId: string): Promise<SessionDetail> {
  const authToken = getAuthToken();
  
  try {
    return await handleAPICall<SessionDetail>(async () => {
      return fetch(`${API_URL}/api/sessions/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });
    });
  } catch (error) {
    if (error instanceof APIError) {
      useToastStore.getState().addToast(getUserFriendlyErrorMessage(error), 'error');
    }
    throw error;
  }
}

export async function createNewSession(name?: string): Promise<Session> {
  const authToken = getAuthToken();
  
  try {
    const session = await handleAPICall<Session>(async () => {
      return fetch(`${API_URL}/api/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: name || `Session ${new Date().toLocaleString()}`,
        }),
      });
    });
    
    useToastStore.getState().addToast('Sesión creada exitosamente', 'success');
    return session;
  } catch (error) {
    if (error instanceof APIError) {
      useToastStore.getState().addToast(getUserFriendlyErrorMessage(error), 'error');
    }
    throw error;
  }
}

export async function loadSession(sessionId: string): Promise<void> {
  const sessionDetail = await fetchSessionDetail(sessionId);
  
  // Update chat store
  const chatStore = useChatStore.getState();
  chatStore.setSession(sessionId);
  
  // Convert timestamp strings to Date objects
  const messages = sessionDetail.messages.map((msg) => ({
    ...msg,
    timestamp: new Date(msg.timestamp),
  }));
  chatStore.loadMessages(messages);
  
  // Update diagram store
  const diagramStore = useDiagramStore.getState();
  if (sessionDetail.diagram) {
    diagramStore.setDiagramId(sessionDetail.diagram.id);
    diagramStore.setNodes(sessionDetail.diagram.nodes || []);
    diagramStore.setEdges(sessionDetail.diagram.edges || []);
  } else {
    diagramStore.clearDiagram();
  }
}

export async function loadOrCreateSession(): Promise<string> {
  try {
    // Try to fetch existing sessions
    const sessions = await fetchSessions();
    
    // Find the most recent active session
    const activeSession = sessions
      .filter((s) => s.is_active)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())[0];
    
    if (activeSession) {
      await loadSession(activeSession.id);
      return activeSession.id;
    }
    
    // If no active session, create a new one
    const newSession = await createNewSession('Nueva Sesión');
    
    // Load the new session (this will fetch the welcome message from backend)
    await loadSession(newSession.id);
    
    return newSession.id;
  } catch (error) {
    console.error('Error loading or creating session:', error);
    throw error;
  }
}

'use client';

import { useState, useEffect } from 'react';
import { useChatStore } from '@/store';
import { fetchSessions, createNewSession, loadSession } from '@/lib/sessionUtils';

interface Session {
  id: string;
  name: string;
  updated_at: string;
  is_active: boolean;
}

interface SessionSelectorProps {
  onSessionChange?: (sessionId: string) => void;
  onSessionCreate?: (session: Session) => void;
}

export default function SessionSelector({ onSessionChange, onSessionCreate }: SessionSelectorProps) {
  const { currentSessionId } = useChatStore();
  
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [isCreatingSession, setIsCreatingSession] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const fetchedSessions = await fetchSessions();
      setSessions(fetchedSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const handleSessionChange = async (sessionId: string) => {
    try {
      await loadSession(sessionId);
      setIsDropdownOpen(false);
      onSessionChange?.(sessionId);
    } catch (error) {
      console.error('Error changing session:', error);
    }
  };

  const handleCreateNewSession = async () => {
    setIsCreatingSession(true);
    try {
      const newSession = await createNewSession(`Nueva Sesión ${new Date().toLocaleString()}`);
      
      // Switch to the new session automatically (this will load the welcome message from backend)
      await loadSession(newSession.id);
      
      // Reload sessions list
      await loadSessions();
      setIsDropdownOpen(false);
      
      onSessionCreate?.(newSession);
    } catch (error) {
      console.error('Error creating new session:', error);
    } finally {
      setIsCreatingSession(false);
    }
  };

  const currentSession = sessions.find((s) => s.id === currentSessionId);

  return (
    <div className="relative">
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
      >
        <svg
          className="w-4 h-4 text-gray-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span className="text-gray-700">
          {currentSession?.name || 'Seleccionar sesión'}
        </span>
        {/* Current session indicator */}
        {currentSession && (
          <span className="w-2 h-2 bg-green-500 rounded-full" title="Sesión activa" />
        )}
        <svg
          className={`w-4 h-4 text-gray-600 transition-transform ${
            isDropdownOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isDropdownOpen && (
        <>
          <div className="absolute top-full left-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
            {/* Create New Session Button */}
            <button
              onClick={handleCreateNewSession}
              disabled={isCreatingSession}
              className="w-full px-4 py-3 text-left text-sm font-medium text-blue-600 hover:bg-blue-50 border-b border-gray-200 flex items-center gap-2 disabled:opacity-50"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              {isCreatingSession ? 'Creando...' : 'Nueva Sesión'}
            </button>

            {/* Sessions List */}
            {isLoadingSessions ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                Cargando sesiones...
              </div>
            ) : sessions.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                No hay sesiones disponibles
              </div>
            ) : (
              sessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => handleSessionChange(session.id)}
                  className={`w-full px-4 py-3 text-left text-sm hover:bg-gray-50 transition-colors ${
                    session.id === currentSessionId
                      ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                      : 'text-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{session.name}</div>
                    {/* Current session indicator */}
                    {session.id === currentSessionId && (
                      <svg
                        className="w-4 h-4 text-blue-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(session.updated_at).toLocaleString()}
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Click outside to close dropdown */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsDropdownOpen(false)}
          />
        </>
      )}
    </div>
  );
}

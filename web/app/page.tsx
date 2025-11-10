'use client';

import { useCallback } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Dashboard from '@/components/Dashboard';
import { loadOrCreateSession } from '@/lib/sessionUtils';

export default function Home() {
  const handleLoadSession = useCallback(async () => {
    try {
      await loadOrCreateSession();
    } catch (error) {
      console.error('Error loading session:', error);
    }
  }, []);

  return (
    <ProtectedRoute>
      <Dashboard onLoadSession={handleLoadSession} />
    </ProtectedRoute>
  );
}

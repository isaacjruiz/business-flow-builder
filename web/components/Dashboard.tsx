'use client';

import { useEffect } from 'react';
import Canvas from './Canvas';
import Chat from './Chat';
import ResizableLayout from './ResizableLayout';
import DashboardHeader from './DashboardHeader';
import ConfirmDialog from './ConfirmDialog';
import { useConfirmStore } from '@/store/confirmStore';

interface DashboardProps {
  onLoadSession?: () => Promise<void>;
}

export default function Dashboard({ onLoadSession }: DashboardProps) {
  const confirmStore = useConfirmStore();

  useEffect(() => {
    // Load initial session when dashboard mounts
    if (onLoadSession) {
      onLoadSession();
    }
  }, [onLoadSession]);

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      {/* Header */}
      <DashboardHeader />
      
      {/* Main content area with resizable panels */}
      <div className="flex-1 overflow-hidden">
        <ResizableLayout
          leftPanel={
            <div className="h-full bg-gray-50">
              <Canvas />
            </div>
          }
          rightPanel={
            <div className="h-full bg-white border-l border-gray-200">
              <Chat />
            </div>
          }
          defaultLeftWidth={60}
          minLeftWidth={30}
          maxLeftWidth={80}
        />
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmStore.isOpen}
        title={confirmStore.title}
        message={confirmStore.message}
        confirmLabel={confirmStore.confirmLabel}
        cancelLabel={confirmStore.cancelLabel}
        variant={confirmStore.variant}
        onConfirm={confirmStore.confirm}
        onCancel={confirmStore.cancel}
      />
    </div>
  );
}

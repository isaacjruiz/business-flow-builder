import { create } from 'zustand';

interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  variant: 'danger' | 'warning' | 'info';
  onConfirm: (() => void) | null;
  onCancel: (() => void) | null;
}

interface ConfirmStore extends ConfirmDialogState {
  showConfirm: (config: {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
    onCancel?: () => void;
  }) => void;
  hideConfirm: () => void;
  confirm: () => void;
  cancel: () => void;
}

export const useConfirmStore = create<ConfirmStore>((set, get) => ({
  isOpen: false,
  title: '',
  message: '',
  confirmLabel: 'Confirmar',
  cancelLabel: 'Cancelar',
  variant: 'warning',
  onConfirm: null,
  onCancel: null,

  showConfirm: (config) => {
    set({
      isOpen: true,
      title: config.title,
      message: config.message,
      confirmLabel: config.confirmLabel || 'Confirmar',
      cancelLabel: config.cancelLabel || 'Cancelar',
      variant: config.variant || 'warning',
      onConfirm: config.onConfirm,
      onCancel: config.onCancel || null,
    });
  },

  hideConfirm: () => {
    set({
      isOpen: false,
      onConfirm: null,
      onCancel: null,
    });
  },

  confirm: () => {
    const { onConfirm } = get();
    if (onConfirm) {
      onConfirm();
    }
    get().hideConfirm();
  },

  cancel: () => {
    const { onCancel } = get();
    if (onCancel) {
      onCancel();
    }
    get().hideConfirm();
  },
}));

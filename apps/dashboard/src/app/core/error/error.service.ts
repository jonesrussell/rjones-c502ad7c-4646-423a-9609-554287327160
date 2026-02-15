import { Injectable, inject, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  type: 'error' | 'warning' | 'info' | 'success';
  duration?: number;
}

@Injectable({ providedIn: 'root' })
export class ErrorService {
  private toasts = signal<Toast[]>([]);
  private nextId = 0;

  toasts$ = this.toasts.asReadonly();

  showError(message: string, duration = 5000) {
    this.add({ message, type: 'error', duration });
  }

  showWarning(message: string, duration = 5000) {
    this.add({ message, type: 'warning', duration });
  }

  showInfo(message: string, duration = 3000) {
    this.add({ message, type: 'info', duration });
  }

  showSuccess(message: string, duration = 3000) {
    this.add({ message, type: 'success', duration });
  }

  dismiss(id: number) {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private add(toast: Omit<Toast, 'id'>) {
    const id = this.nextId++;
    const full: Toast = { ...toast, id };
    this.toasts.update((list) => [...list, full]);
    const duration = toast.duration ?? 5000;
    if (duration > 0) {
      setTimeout(() => this.dismiss(id), duration);
    }
  }
}

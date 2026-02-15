import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ErrorService, Toast } from './error.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
         role="region" aria-label="Notifications">
      @for (t of errorSvc.toasts$(); track t.id) {
        <div
          [attr.role]="'alert'"
          [attr.aria-live]="t.type === 'error' ? 'assertive' : 'polite'"
          class="pointer-events-auto px-4 py-3 rounded-lg shadow-lg border text-sm font-medium
                 {{ typeClasses(t.type) }}"
        >
          <div class="flex items-center justify-between gap-3">
            <span>{{ t.message }}</span>
            <button
              (click)="errorSvc.dismiss(t.id)"
              class="flex-shrink-0 p-1 rounded hover:bg-black/10 dark:hover:bg-white/10"
              [attr.aria-label]="'Dismiss'"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  errorSvc = inject(ErrorService);

  typeClasses(type: Toast['type']): string {
    switch (type) {
      case 'error':
        return 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30 text-red-800 dark:text-red-200';
      case 'warning':
        return 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200';
      case 'success':
        return 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200';
      default:
        return 'bg-slate-50 dark:bg-navy-800 border-slate-200 dark:border-navy-600 text-slate-800 dark:text-slate-200';
    }
  }
}

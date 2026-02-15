import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { RouterLink } from '@angular/router';
import { TasksService, Task } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme.service';
import { TaskCardComponent } from './task-card.component';
import { TaskFormComponent } from './task-form.component';

type SortOption = 'order' | 'title' | 'created' | 'status';

const STATUS_ORDER: Record<string, number> = { todo: 0, in_progress: 1, done: 2 };

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [CommonModule, DragDropModule, TaskCardComponent, TaskFormComponent, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-100 dark:bg-slate-900">
      <header class="bg-white dark:bg-slate-800 shadow">
        <div class="max-w-4xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <h1 class="text-xl font-bold text-slate-800 dark:text-slate-100">Tasks</h1>
          <div class="flex items-center gap-4">
            <div class="flex gap-2">
              <select
                [value]="statusFilter()"
                (change)="statusFilter.set($any($event.target).value)"
                class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 text-sm"
              >
                <option value="">All statuses</option>
                <option value="todo">Todo</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
              <select
                [value]="categoryFilter()"
                (change)="categoryFilter.set($any($event.target).value)"
                class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 text-sm"
              >
                <option value="">All categories</option>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
              </select>
              <select
                [value]="sortBy()"
                (change)="sortBy.set($any($event.target).value)"
                class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 text-sm"
              >
                <option value="order">Sort: Manual</option>
                <option value="title">Title (A → Z)</option>
                <option value="created">Created (Newest)</option>
                <option value="status">Status</option>
              </select>
            </div>
            @if (showAuditLink()) {
              <a routerLink="/audit" class="text-sm text-blue-600 hover:underline">Audit Log</a>
            }
            <button
              (click)="theme.toggle()"
              class="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
            >
              @if (theme.isDark()) {
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clip-rule="evenodd" />
                </svg>
              } @else {
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              }
            </button>
            <span class="text-sm text-slate-600 dark:text-slate-400">{{ auth.currentUser()?.email }}</span>
            <button
              (click)="auth.logout()"
              class="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <main class="max-w-4xl mx-auto px-4 py-6">
        <div class="mb-6">
          <app-task-form (created)="tasksSvc.loadTasks()" />
        </div>
        @if (tasksSvc.loading()) {
          <p class="text-slate-500">Loading...</p>
        } @else {
          <div
            cdkDropList
            [cdkDropListDisabled]="sortBy() !== 'order'"
            (cdkDropListDropped)="onDrop($event)"
            class="space-y-3"
          >
            @for (task of filteredTasks(); track task.id) {
              <app-task-card
                [task]="task"
                (updated)="tasksSvc.loadTasks()"
                (deleted)="tasksSvc.loadTasks()"
              />
            }
          </div>
          @if (filteredTasks().length === 0) {
            <p class="text-slate-500 text-center py-8">No tasks yet. Create one above.</p>
          }
        }
      </main>
    </div>
  `,
})
export class TasksPageComponent implements OnInit {
  tasksSvc = inject(TasksService);
  auth = inject(AuthService);
  theme = inject(ThemeService);

  statusFilter = signal<string>('');
  categoryFilter = signal<string>('');
  sortBy = signal<SortOption>('order');

  showAuditLink = () => {
    const role = this.auth.currentUser()?.role ?? '';
    return role === 'owner' || role === 'admin';
  };

  filteredTasks = computed(() => {
    const tasks = this.tasksSvc.tasks();
    const status = this.statusFilter();
    const category = this.categoryFilter();
    const sort = this.sortBy();

    const filtered = tasks.filter((t) => {
      if (status && t.status !== status) return false;
      if (category && t.category !== category) return false;
      return true;
    });

    switch (sort) {
      case 'title':
        return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
      case 'created':
        return [...filtered].sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case 'status':
        return [...filtered].sort((a, b) =>
          (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99)
        );
      default:
        return filtered;
    }
  });

  ngOnInit() {
    this.tasksSvc.loadTasks();
  }

  onDrop(event: CdkDragDrop<Task[]>) {
    const tasks = this.filteredTasks();
    const item = tasks[event.previousIndex];
    if (!item) return;
    const newOrder = event.currentIndex;
    this.tasksSvc.reorder(item.id, newOrder).subscribe();
  }
}

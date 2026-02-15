import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { RouterLink } from '@angular/router';
import { TasksService, Task } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';
import { TaskCardComponent } from './task-card.component';
import { TaskFormComponent } from './task-form.component';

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
            </div>
            @if (showAuditLink()) {
              <a routerLink="/audit" class="text-sm text-blue-600 hover:underline">Audit Log</a>
            }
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

  statusFilter = signal<string>('');
  categoryFilter = signal<string>('');

  showAuditLink = () => {
    const role = this.auth.currentUser()?.role ?? '';
    return role === 'owner' || role === 'admin';
  };

  filteredTasks = computed(() => {
    const tasks = this.tasksSvc.tasks();
    const status = this.statusFilter();
    const category = this.categoryFilter();
    return tasks.filter((t) => {
      if (status && t.status !== status) return false;
      if (category && t.category !== category) return false;
      return true;
    });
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

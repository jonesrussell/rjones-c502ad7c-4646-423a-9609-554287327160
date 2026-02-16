import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { Task, TaskStatus, TasksService } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';
import { isPrivilegedRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, DragDropModule, FormsModule],
  template: `
    <div
      role="article"
      [attr.aria-label]="'Task: ' + task.title + '. ' + task.category + ', ' + task.status"
      cdkDrag
      [cdkDragData]="task"
      [cdkDragDisabled]="!canEdit"
      tabindex="0"
      (keydown.enter)="onCardEnter($event)"
      (keydown.delete)="onCardDelete()"
      (keydown)="onKeydown($event)"
      class="group rounded-lg p-3.5 transition-all duration-200 outline-none
             bg-white border border-slate-200 shadow-card-light hover:shadow-md
             focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 dark:focus-visible:ring-offset-navy-900
             dark:bg-navy-700/60 dark:border-navy-500/50 dark:shadow-card-dark dark:hover:border-accent-cyan/20 dark:hover:shadow-glow-cyan-sm"
    >
      <!-- Drag placeholder -->
      <div *cdkDragPlaceholder
           class="rounded-lg border-2 border-dashed h-20
                  border-slate-300 bg-slate-100
                  dark:border-accent-cyan/20 dark:bg-accent-cyan/5">
      </div>

      <!-- Card content -->
      <div class="flex items-start gap-3">
        <!-- Drag handle: only this area shows grab cursor and starts drag -->
        @if (canEdit) {
        <div class="mt-0.5 flex flex-col gap-[3px] opacity-0 group-hover:opacity-40 group-focus-within:opacity-40 transition-opacity pt-1 cursor-grab active:cursor-grabbing shrink-0"
             cdkDragHandle
             title="Drag to move">
          <div class="flex gap-[3px]">
            <div class="w-1 h-1 rounded-full bg-current"></div>
            <div class="w-1 h-1 rounded-full bg-current"></div>
          </div>
          <div class="flex gap-[3px]">
            <div class="w-1 h-1 rounded-full bg-current"></div>
            <div class="w-1 h-1 rounded-full bg-current"></div>
          </div>
          <div class="flex gap-[3px]">
            <div class="w-1 h-1 rounded-full bg-current"></div>
            <div class="w-1 h-1 rounded-full bg-current"></div>
          </div>
        </div>
        }

        <!-- Main content -->
        <div class="flex-1 min-w-0">
          @if (editing) {
            <input
              [ngModel]="editTitle"
              (ngModelChange)="editTitle = $event"
              (blur)="saveEdit()"
              (keydown.enter)="saveEdit()"
              (keydown.escape)="editing = false"
              class="w-full px-2 py-1 rounded-lg text-sm outline-none transition-all
                     bg-slate-50 border border-slate-300 text-slate-800 input-glow-light
                     dark:bg-navy-800 dark:border-navy-400 dark:text-slate-100 dark:input-glow"
              (click)="$event.stopPropagation()"
            />
          } @else {
            <span
              class="block text-sm font-medium leading-snug truncate
                     text-slate-700 dark:text-slate-200"
              (dblclick)="startEdit()"
              [title]="canEdit ? 'Double-click to edit' : null"
            >
              {{ task.title }}
            </span>
          }

          <!-- Meta row -->
          <div class="flex items-center gap-2 mt-2">
            <span class="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded
                         {{ categoryClasses }}">
              {{ task.category }}
            </span>
            <span class="text-[10px] font-mono
                         text-slate-400 dark:text-slate-500">
              {{ task.createdAt | date:'MMM d' }}
            </span>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-col items-end gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
          @if (canEdit) {
            <div class="flex items-center gap-1">
              <button
                (click)="startEdit(); $event.stopPropagation()"
                class="p-1 rounded transition-colors
                       text-slate-400 hover:text-slate-600 hover:bg-slate-100
                       dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-600"
                title="Edit"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
              <button
                (click)="deleteTask(); $event.stopPropagation()"
                class="p-1 rounded transition-colors
                       text-slate-400 hover:text-red-500 hover:bg-red-50
                       dark:text-slate-500 dark:hover:text-red-400 dark:hover:bg-red-500/10"
                title="Delete"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
              </button>
            </div>
            <select
              [ngModel]="task.status"
              (ngModelChange)="onStatusChange($event)"
              (click)="$event.stopPropagation()"
              aria-label="Change task status"
              class="text-[10px] font-semibold uppercase tracking-wider
                     pl-1.5 pr-5 py-0.5 rounded border cursor-pointer appearance-none
                     bg-no-repeat bg-[length:12px] bg-[right_2px_center]
                     bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22%2394a3b8%22%3E%3Cpath%20fill-rule%3D%22evenodd%22%20d%3D%22M5.23%207.21a.75.75%200%20011.06.02L10%2011.168l3.71-3.938a.75.75%200%20111.08%201.04l-4.25%204.5a.75.75%200%2001-1.08%200l-4.25-4.5a.75.75%200%2001.02-1.06z%22%20clip-rule%3D%22evenodd%22%2F%3E%3C%2Fsvg%3E')]
                     bg-slate-50 border-slate-200 text-slate-600
                     focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:ring-offset-1
                     dark:bg-navy-800 dark:border-navy-500 dark:text-slate-400 dark:focus:ring-offset-navy-700">
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          }
        </div>
      </div>
    </div>
  `,
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;
  @Output() updated = new EventEmitter<void>();
  @Output() deleted = new EventEmitter<void>();
  @Output() reorder = new EventEmitter<'up' | 'down'>();

  tasksSvc = inject(TasksService);
  auth = inject(AuthService);

  editing = false;
  editTitle = '';

  get canEdit(): boolean {
    return isPrivilegedRole(this.auth.currentUser()?.role ?? '');
  }

  get categoryClasses(): string {
    return this.task.category === 'work'
      ? 'bg-sky-100 text-sky-700 dark:bg-accent-cyan/10 dark:text-accent-cyan'
      : 'bg-orange-100 text-orange-700 dark:bg-accent-orange/10 dark:text-accent-orange';
  }

  onKeydown(event: KeyboardEvent) {
    if (!this.canEdit || this.editing) return;
    if (!event.altKey) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.reorder.emit('up');
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.reorder.emit('down');
    }
  }

  onCardEnter(event: Event) {
    if (!this.canEdit || this.editing) return;
    event.preventDefault();
    this.startEdit();
  }

  onCardDelete() {
    if (!this.canEdit || this.editing) return;
    this.deleteTask();
  }

  startEdit() {
    if (!this.canEdit) return;
    this.editTitle = this.task.title;
    this.editing = true;
  }

  saveEdit() {
    if (!this.editTitle.trim() || this.editTitle === this.task.title) {
      this.editing = false;
      return;
    }
    const previousTitle = this.task.title;
    this.tasksSvc.update(this.task.id, { title: this.editTitle.trim() }).subscribe({
      next: () => {
        this.updated.emit();
        this.editing = false;
      },
      error: () => {
        this.editTitle = previousTitle;
      },
    });
  }

  onStatusChange(status: TaskStatus) {
    this.tasksSvc.update(this.task.id, { status }).subscribe({
      next: () => this.updated.emit(),
    });
  }

  deleteTask() {
    if (confirm('Delete this task?')) {
      this.tasksSvc.delete(this.task.id).subscribe({
        next: () => this.deleted.emit(),
      });
    }
  }
}

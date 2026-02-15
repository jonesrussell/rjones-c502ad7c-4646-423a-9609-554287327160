import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragHandle, DragDropModule } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { Task, TaskStatus, TasksService } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, DragDropModule, FormsModule],
  template: `
    <div
      cdkDrag
      class="bg-white dark:bg-slate-800 rounded-lg shadow p-4 flex items-center gap-4"
    >
      <span cdkDragHandle class="cursor-grab text-slate-400">⋮⋮</span>
      <div class="flex-1 min-w-0">
        @if (editing) {
          <input
            [ngModel]="editTitle"
            (ngModelChange)="editTitle = $event"
            (blur)="saveEdit()"
            (keydown.enter)="saveEdit()"
            class="w-full px-2 py-1 border rounded dark:bg-slate-700 dark:border-slate-600"
            (click)="$event.stopPropagation()"
          />
        } @else {
          <span
            class="block font-medium text-slate-800 dark:text-slate-100 truncate"
            (dblclick)="startEdit()"
          >
            {{ task.title }}
          </span>
          <div class="flex gap-2 mt-1">
            <span
              class="text-xs px-2 py-0.5 rounded"
              [class.bg-amber-100]="task.status === 'todo'"
              [class.text-amber-800]="task.status === 'todo'"
              [class.bg-blue-100]="task.status === 'in_progress'"
              [class.text-blue-800]="task.status === 'in_progress'"
              [class.bg-green-100]="task.status === 'done'"
              [class.text-green-800]="task.status === 'done'"
            >
              {{ task.status }}
            </span>
            <span class="text-xs text-slate-500">{{ task.category }}</span>
          </div>
        }
      </div>
      <div class="flex items-center gap-2">
        <select
          [value]="task.status"
          (change)="onStatusChange($any($event.target).value)"
          class="text-sm px-2 py-1 rounded border dark:bg-slate-700 dark:border-slate-600"
        >
          <option value="todo">Todo</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
        @if (canEdit) {
          <button
            (click)="deleteTask()"
            class="text-red-500 hover:text-red-700 text-sm"
          >
            Delete
          </button>
        }
      </div>
    </div>
  `,
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;
  @Output() updated = new EventEmitter<void>();
  @Output() deleted = new EventEmitter<void>();

  tasksSvc = inject(TasksService);
  auth = inject(AuthService);

  editing = false;
  editTitle = '';

  canEdit = true;

  startEdit() {
    this.editTitle = this.task.title;
    this.editing = true;
  }

  saveEdit() {
    if (this.editTitle.trim() && this.editTitle !== this.task.title) {
      this.tasksSvc.update(this.task.id, { title: this.editTitle.trim() }).subscribe({
        next: () => this.updated.emit(),
      });
    }
    this.editing = false;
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

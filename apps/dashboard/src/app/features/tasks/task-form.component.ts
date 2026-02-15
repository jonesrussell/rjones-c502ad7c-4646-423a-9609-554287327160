import { Component, output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TasksService, TaskStatus, TaskCategory } from '../../core/tasks.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="flex flex-wrap gap-4">
      <input
        formControlName="title"
        placeholder="New task title"
        class="flex-1 min-w-[200px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
      />
      <select
        formControlName="status"
        class="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
      >
        <option value="todo">Todo</option>
        <option value="in_progress">In progress</option>
        <option value="done">Done</option>
      </select>
      <select
        formControlName="category"
        class="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
      >
        <option value="work">Work</option>
        <option value="personal">Personal</option>
      </select>
      <button
        type="submit"
        [disabled]="form.invalid"
        class="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg"
      >
        Add task
      </button>
    </form>
  `,
})
export class TaskFormComponent {
  created = output<void>();
  private fb = inject(FormBuilder);
  private tasksSvc = inject(TasksService);

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    status: [TaskStatus.Todo as TaskStatus],
    category: [TaskCategory.Work as TaskCategory],
  });


  onSubmit() {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.tasksSvc
      .create({
        title: v.title,
        status: v.status,
        category: v.category,
      })
      .subscribe({
        next: () => {
          this.form.reset({ title: '', status: TaskStatus.Todo, category: TaskCategory.Work });
          this.created.emit();
        },
      });
  }
}

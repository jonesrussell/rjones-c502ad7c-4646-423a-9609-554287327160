import { Component, output, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TasksService, TaskStatus, TaskCategory } from '../../core/tasks.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()"
          class="flex flex-wrap items-end gap-3">
      <div class="flex-1 min-w-[200px]">
        <label for="task-title" class="sr-only">Task title</label>
        <input
          id="task-title"
          #titleInput
          formControlName="title"
          placeholder="What needs to be done?"
          class="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all duration-200
                 bg-white border border-slate-200 text-slate-800 placeholder-slate-400 input-glow-light
                 dark:bg-navy-700/50 dark:border-navy-500 dark:text-slate-100 dark:placeholder-slate-500 dark:input-glow"
        />
      </div>
      <select
        formControlName="category"
        aria-label="Task category"
        class="px-3 py-2.5 rounded-xl text-sm outline-none transition-all duration-200 cursor-pointer
               bg-white border border-slate-200 text-slate-700
               dark:bg-navy-700/50 dark:border-navy-500 dark:text-slate-300"
      >
        <option value="work">Work</option>
        <option value="personal">Personal</option>
      </select>
      <button
        type="submit"
        [disabled]="form.invalid"
        class="px-5 py-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200
               bg-accent-cyan-dim text-white hover:bg-accent-cyan disabled:opacity-30 disabled:cursor-not-allowed
               hover:shadow-glow-cyan active:scale-[0.97]"
      >
        <span class="inline-flex items-center gap-1.5">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
          </svg>
          Add
        </span>
      </button>
    </form>
  `,
})
export class TaskFormComponent {
  created = output<void>();
  private fb = inject(FormBuilder);
  private tasksSvc = inject(TasksService);

  @ViewChild('titleInput') titleInput!: ElementRef<HTMLInputElement>;

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    status: [TaskStatus.Todo as TaskStatus],
    category: [TaskCategory.Work as TaskCategory],
  });

  focusInput() {
    this.titleInput?.nativeElement?.focus();
  }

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

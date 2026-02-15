import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { TaskStatus, TaskCategory } from '@turbovets-stms/data';
import type { Task, CreateTaskDto } from '@turbovets-stms/data';

export type { Task };
export { TaskStatus, TaskCategory };

/**
 * Task CRUD and reorder. State in Signals (tasks, loading); all mutations update local state on success.
 */
@Injectable({ providedIn: 'root' })
export class TasksService {
  private tasksSignal = signal<Task[]>([]);
  private loadingSignal = signal(false);

  tasks = this.tasksSignal.asReadonly();
  loading = this.loadingSignal.asReadonly();

  private http = inject(HttpClient);
  private api = environment.apiUrl + '/tasks';

  /** GET /tasks; populates tasks signal. */
  loadTasks() {
    this.loadingSignal.set(true);
    this.http.get<Task[]>(this.api).subscribe({
      next: (tasks) => {
        this.tasksSignal.set(tasks);
        this.loadingSignal.set(false);
      },
      error: () => this.loadingSignal.set(false),
    });
  }

  /** POST /tasks; appends task to state on success. */
  create(dto: CreateTaskDto) {
    return this.http.post<Task>(this.api, dto).pipe(
      tap((task) =>
        this.tasksSignal.update((t) =>
          [...t, task].sort((a, b) => a.sortOrder - b.sortOrder)
        )
      )
    );
  }

  /** PUT /tasks/:id; updates task in state on success. */
  update(id: string, dto: Partial<CreateTaskDto>) {
    return this.http.put<Task>(this.api + '/' + id, dto).pipe(
      tap((updated) =>
        this.tasksSignal.update((t) =>
          t.map((x) => (x.id === id ? updated : x)).sort((a, b) => a.sortOrder - b.sortOrder)
        )
      )
    );
  }

  /** DELETE /tasks/:id; removes task from state on success. */
  delete(id: string) {
    return this.http.delete(this.api + '/' + id).pipe(
      tap(() => this.tasksSignal.update((t) => t.filter((x) => x.id !== id)))
    );
  }

  /** PUT /tasks/:id with sortOrder for drag reorder. */
  reorder(id: string, sortOrder: number) {
    return this.http.put<Task>(this.api + '/' + id, { sortOrder }).pipe(
      tap((updated) =>
        this.tasksSignal.update((t) =>
          t.map((x) => (x.id === id ? updated : x)).sort((a, b) => a.sortOrder - b.sortOrder)
        )
      )
    );
  }
}

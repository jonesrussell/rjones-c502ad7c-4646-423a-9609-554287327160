import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { TaskStatus, TaskCategory } from '@turbovets-stms/data';
import type { Task, CreateTaskDto } from '@turbovets-stms/data';

export type { Task };
export { TaskStatus, TaskCategory };

@Injectable({ providedIn: 'root' })
export class TasksService {
  private tasksSignal = signal<Task[]>([]);
  private loadingSignal = signal(false);

  tasks = this.tasksSignal.asReadonly();
  loading = this.loadingSignal.asReadonly();

  private http = inject(HttpClient);
  private api = environment.apiUrl + '/tasks';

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

  create(dto: CreateTaskDto) {
    return this.http.post<Task>(this.api, dto).pipe(
      tap((task) =>
        this.tasksSignal.update((t) =>
          [...t, task].sort((a, b) => a.sortOrder - b.sortOrder)
        )
      )
    );
  }

  update(id: string, dto: Partial<CreateTaskDto>) {
    return this.http.put<Task>(this.api + '/' + id, dto).pipe(
      tap((updated) =>
        this.tasksSignal.update((t) =>
          t.map((x) => (x.id === id ? updated : x)).sort((a, b) => a.sortOrder - b.sortOrder)
        )
      )
    );
  }

  delete(id: string) {
    return this.http.delete(this.api + '/' + id).pipe(
      tap(() => this.tasksSignal.update((t) => t.filter((x) => x.id !== id)))
    );
  }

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

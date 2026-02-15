import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
const API_URL = 'http://localhost:3000/api';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskCategory = 'work' | 'personal';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  category: TaskCategory;
  sortOrder: number;
  userId: string;
  organizationId: string;
  createdAt: string;
}

export interface CreateTaskDto {
  title: string;
  status?: TaskStatus;
  category?: TaskCategory;
  sortOrder?: number;
}

@Injectable({ providedIn: 'root' })
export class TasksService {
  private tasksSignal = signal<Task[]>([]);
  private loadingSignal = signal(false);

  tasks = this.tasksSignal.asReadonly();
  loading = this.loadingSignal.asReadonly();

  constructor(private http: HttpClient) {}

  private api = API_URL + '/tasks';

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

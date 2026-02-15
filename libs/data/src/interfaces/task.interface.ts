export enum TaskStatus {
  Todo = 'todo',
  InProgress = 'in_progress',
  Done = 'done',
}

export enum TaskCategory {
  Work = 'work',
  Personal = 'personal',
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  category: TaskCategory;
  sortOrder: number;
  userId: string;
  organizationId: string;
  createdAt: Date;
}

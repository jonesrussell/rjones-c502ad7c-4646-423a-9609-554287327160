import { Component, OnInit, inject, signal, computed, ViewChild, HostListener, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { A11yModule } from '@angular/cdk/a11y';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { RouterLink } from '@angular/router';
import { TasksService, Task, TaskStatus } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme.service';
import { TaskCardComponent } from './task-card.component';
import { TaskFormComponent } from './task-form.component';
import { isPrivilegedRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { getRoleBadgeClasses } from '../../core/role-utils';

/**
 * Main Kanban board page. Uses Angular Signals for reactive state:
 *   - TasksService.tasks() → filteredTasks (by category) → todoTasks / inProgressTasks / doneTasks
 *   - Drag-and-drop uses CDK with optimistic updates (immediate UI, server sync in background)
 *   - Global keyboard shortcuts (N=new, T=theme, ?=help, Esc=close)
 *   - RBAC: canCreateTask / showAuditLink hide controls for Viewer role
 */
@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [CommonModule, A11yModule, DragDropModule, TaskCardComponent, TaskFormComponent, RouterLink],
  templateUrl: './tasks-page.component.html',
})
export class TasksPageComponent implements OnInit {
  tasksSvc = inject(TasksService);
  auth = inject(AuthService);
  theme = inject(ThemeService);

  @ViewChild('taskForm') taskForm!: TaskFormComponent;

  private el = inject(ElementRef);
  private cdr = inject(ChangeDetectorRef);

  categoryFilter = signal<string>('');
  showShortcuts = signal(false);
  reorderAnnouncement = signal('');
  /** Only true for initial load so card stagger runs once; off after so drag/reorder doesn't re-animate. */
  playCardEntryAnimation = signal(true);

  showAuditLink = () => isPrivilegedRole(this.auth.currentUser()?.role ?? '');

  get canCreateTask(): boolean {
    return isPrivilegedRole(this.auth.currentUser()?.role ?? '');
  }

  get roleBadgeClasses(): string {
    return getRoleBadgeClasses(this.auth.currentUser()?.role);
  }

  private filteredTasks = computed(() => {
    const tasks = this.tasksSvc.tasks();
    const category = this.categoryFilter();
    if (!category) return tasks;
    return tasks.filter(t => t.category === category);
  });

  todoTasks = computed(() =>
    this.filteredTasks()
      .filter(t => t.status === 'todo')
      .sort((a, b) => a.sortOrder - b.sortOrder)
  );

  inProgressTasks = computed(() =>
    this.filteredTasks()
      .filter(t => t.status === 'in_progress')
      .sort((a, b) => a.sortOrder - b.sortOrder)
  );

  doneTasks = computed(() =>
    this.filteredTasks()
      .filter(t => t.status === 'done')
      .sort((a, b) => a.sortOrder - b.sortOrder)
  );

  totalTasks = computed(() => this.filteredTasks().length);
  todoCount = computed(() => this.todoTasks().length);
  inProgressCount = computed(() => this.inProgressTasks().length);
  doneCount = computed(() => this.doneTasks().length);

  completionPercent = computed(() => {
    const total = this.totalTasks();
    if (total === 0) return 0;
    return Math.round((this.doneCount() / total) * 100);
  });

  /**
   * Initialize the component.
   */
  ngOnInit() {
    this.tasksSvc.loadTasks();
    // Disable card entry animation after initial load so drag/reorder doesn't retrigger it.
    setTimeout(() => this.playCardEntryAnimation.set(false), 800);
  }

  /**
   * Handle dropping a task into a column.
   * @param event - The drag-and-drop event.
   * @param targetStatus - The target status to update the task to.
   */
  onDrop(event: CdkDragDrop<Task[]>, targetStatus: string) {
    const task = event.item.data as Task;
    if (!task) return;

    const handleError = () => {
      this.tasksSvc.loadTasks();
    };

    if (event.previousContainer !== event.container) {
      // Moving between columns — update status and sortOrder so task lands at drop index.
      // Exclude the moved task from container data (CDK may have already inserted it).
      const targetTasks = (event.container.data as Task[]).filter((t) => t.id !== task.id);
      const sortOrder = this.computeSortOrderForDrop(targetTasks, event.currentIndex);
      const changes = { status: targetStatus as TaskStatus, sortOrder };
      this.tasksSvc.applyOptimistic(task.id, changes);
      this.tasksSvc.update(task.id, changes).subscribe({ error: handleError });
    } else if (event.previousIndex !== event.currentIndex) {
      // Reordering within same column — exclude the moved task and compute proper sortOrder.
      const columnTasks = (event.container.data as Task[]).filter((t) => t.id !== task.id);
      const sortOrder = this.computeSortOrderForDrop(columnTasks, event.currentIndex);
      this.tasksSvc.applyOptimistic(task.id, { sortOrder });
      this.tasksSvc.update(task.id, { sortOrder }).subscribe({ error: handleError });
    }
  }

  /**
   * Handle reordering a task within a column.
   * @param task - The task to reorder.
   * @param direction - The direction to reorder the task.
   */
  onReorder(task: Task, direction: 'up' | 'down') {
    const columnTasks = this.getColumnTasks(task.status as string);
    const currentIndex = columnTasks.findIndex(t => t.id === task.id);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= columnTasks.length) return;

    // Compute sort order to place task at targetIndex
    const siblings = columnTasks.filter(t => t.id !== task.id);
    const sortOrder = this.computeSortOrderForDrop(siblings, targetIndex);

    this.tasksSvc.applyOptimistic(task.id, { sortOrder });
    this.tasksSvc.update(task.id, { sortOrder }).subscribe({
      error: () => this.tasksSvc.loadTasks(),
    });

    // Force synchronous re-render so DOM is updated before we query it
    this.cdr.detectChanges();

    // Restore focus to the moved card
    const cards = this.el.nativeElement.querySelectorAll('app-task-card [tabindex="0"]');
    for (const card of cards) {
      if (card.getAttribute('aria-label')?.includes(task.title)) {
        card.focus();
        break;
      }
    }

    // Announce for screen readers (clear first so repeated moves re-trigger)
    const position = targetIndex + 1;
    const total = columnTasks.length;
    this.reorderAnnouncement.set('');
    requestAnimationFrame(() =>
      this.reorderAnnouncement.set(`${task.title}, moved ${direction}, position ${position} of ${total}`)
    );
  }

  private getColumnTasks(status: string): Task[] {
    switch (status) {
      case 'todo': return this.todoTasks();
      case 'in_progress': return this.inProgressTasks();
      case 'done': return this.doneTasks();
      default: return [];
    }
  }

  /**
   * Compute sortOrder so the dropped task lands at the desired position without reindexing.
   * Uses midpoint between neighbors: e.g. between sortOrder 2 and 4 → 3.
   * At boundaries, goes below first or above last by 1.
   */
  private computeSortOrderForDrop(targetTasks: Task[], dropIndex: number): number {
    if (targetTasks.length === 0) return 0;
    if (dropIndex <= 0) return targetTasks[0].sortOrder - 1;
    if (dropIndex >= targetTasks.length) return targetTasks[targetTasks.length - 1].sortOrder + 1;
    const prev = targetTasks[dropIndex - 1].sortOrder;
    const next = targetTasks[dropIndex].sortOrder;
    return (prev + next) / 2;
  }

  /**
   * Skip to the main content area for screen readers.
   * @param event - The event object.
   */
  skipToMain(event: Event) {
    event.preventDefault();
    const main = document.getElementById('main-content');
    if (main) {
      main.focus();
      main.scrollIntoView();
    }
  }

  /**
   * Handle keyboard shortcuts.
   * @param event - The keyboard event.
   */
  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    // Ignore when typing in inputs
    const tag = (event.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    switch (event.key) {
      case 'n':
      case 'N':
        event.preventDefault();
        if (this.canCreateTask) this.taskForm?.focusInput();
        break;
      case 't':
      case 'T':
        event.preventDefault();
        this.theme.toggle();
        break;
      case '?':
        event.preventDefault();
        this.showShortcuts.set(!this.showShortcuts());
        break;
      case 'Escape':
        this.showShortcuts.set(false);
        break;
    }
  }
}

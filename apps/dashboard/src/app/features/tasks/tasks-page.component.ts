import { Component, OnInit, inject, signal, computed, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { RouterLink } from '@angular/router';
import { TasksService, Task, TaskStatus } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme.service';
import { TaskCardComponent } from './task-card.component';
import { TaskFormComponent } from './task-form.component';
import { isPrivilegedRole } from '@turbovets-stms/data';
import { getRoleBadgeClasses } from '../../core/role-utils';

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [CommonModule, DragDropModule, TaskCardComponent, TaskFormComponent, RouterLink],
  template: `
    <div class="min-h-screen flex flex-col
                bg-slate-50 bg-grid-light dark:bg-navy-900 dark:bg-grid">
      <a href="#main-content" class="absolute left-4 -top-12 focus:top-4 focus:z-50 px-4 py-2 rounded-lg bg-accent-cyan text-white font-medium transition-all focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:ring-offset-2">
        Skip to main content
      </a>

      <!-- Header -->
      <header role="banner" class="border-b
                      bg-white/80 backdrop-blur-sm border-slate-200
                      dark:bg-navy-800/80 dark:backdrop-blur-sm dark:border-navy-600">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div class="flex items-center justify-between gap-4">
            <!-- Brand -->
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow"></div>
                <h1 class="font-display text-lg font-bold tracking-tight
                           text-slate-800 dark:text-slate-100">
                  TURBOVETS <span class="font-normal text-slate-400 dark:text-slate-500">STMS</span>
                </h1>
              </div>
            </div>

            <!-- Right controls: identity → nav → filter → actions -->
            <div class="flex items-center gap-2 sm:gap-3">
              <!-- Identity & context (Orgs, org name, email, role) -->
              <div class="flex items-center gap-2 pr-2 border-r border-slate-200 dark:border-navy-600">
                @if (auth.currentUser()?.role === 'owner') {
                  <a routerLink="/settings/organizations"
                     class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-colors
                            text-slate-500 hover:text-slate-700 hover:bg-slate-100
                            dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700">
                    Orgs
                  </a>
                }
                @if (auth.currentUser()?.organizationName) {
                  <span class="hidden sm:inline text-xs font-medium text-slate-600 dark:text-slate-300" title="Current organization">
                    {{ auth.currentUser()?.organizationName }}
                  </span>
                } @else if (auth.currentUser()) {
                  <span class="hidden sm:inline text-xs text-slate-400 dark:text-slate-500" title="Current organization">—</span>
                }
                <a routerLink="/settings/profile" class="hidden sm:inline text-xs font-mono
                               text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
                  {{ auth.currentUser()?.email }}
                </a>
                <span class="hidden sm:inline text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded
                             {{ roleBadgeClasses }}">
                  {{ auth.currentUser()?.role }}
                </span>
              </div>

              <!-- Admin nav (Users, Audit) -->
              @if (showAuditLink()) {
                <a routerLink="/settings/users"
                   class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-colors
                          text-slate-500 hover:text-slate-700 hover:bg-slate-100
                          dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700">
                  Users
                </a>
                <a routerLink="/audit"
                   class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-colors
                          text-slate-500 hover:text-slate-700 hover:bg-slate-100
                          dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clip-rule="evenodd" />
                  </svg>
                  Audit
                </a>
              }

              <!-- Task filter -->
              <select
                [value]="categoryFilter()"
                (change)="categoryFilter.set($any($event.target).value)"
                class="px-2.5 py-1.5 rounded-lg text-xs outline-none transition-all cursor-pointer
                       bg-slate-100 border border-slate-200 text-slate-600
                       dark:bg-navy-700/50 dark:border-navy-500 dark:text-slate-300"
              >
                <option value="">All categories</option>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
              </select>

              <!-- Actions (theme, logout) -->
              <div class="flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-navy-600">
                <button
                  (click)="theme.toggle()"
                  class="p-1.5 rounded-lg transition-all duration-200
                         text-slate-400 hover:text-slate-600 hover:bg-slate-100
                         dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700"
                  [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
                >
                  @if (theme.isDark()) {
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clip-rule="evenodd" />
                    </svg>
                  } @else {
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                    </svg>
                  }
                </button>
                <button
                  (click)="auth.logout()"
                  class="p-1.5 rounded-lg transition-colors
                         text-slate-400 hover:text-red-500 hover:bg-red-50
                         dark:text-slate-500 dark:hover:text-red-400 dark:hover:bg-red-500/10"
                  title="Logout"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V4a1 1 0 00-1-1H3zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Stats bar + form -->
      <div class="border-b
                  bg-white/50 border-slate-200
                  dark:bg-navy-800/30 dark:border-navy-700">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <!-- Stats row -->
          <div class="flex flex-wrap items-center gap-4 sm:gap-6 mb-4 animate-fade-in">
            <div class="flex items-center gap-6">
              <!-- Total -->
              <div class="flex items-center gap-2">
                <span class="font-display text-2xl font-bold
                             text-slate-800 dark:text-slate-100">
                  {{ totalTasks() }}
                </span>
                <span class="text-xs uppercase tracking-wider
                             text-slate-400 dark:text-slate-500">
                  Tasks
                </span>
              </div>

              <!-- Progress bar -->
              <div class="hidden sm:flex items-center gap-3 min-w-[200px]">
                <div class="flex-1 h-2 rounded-full overflow-hidden
                            bg-slate-200 dark:bg-navy-600">
                  <div class="h-full rounded-full progress-bar-fill"
                       [style.width.%]="completionPercent()">
                  </div>
                </div>
                <span class="text-xs font-mono font-medium min-w-[36px] text-right
                             text-slate-500 dark:text-slate-400">
                  {{ completionPercent() }}%
                </span>
              </div>
            </div>

            <!-- Status counts -->
            <div class="flex items-center gap-3 ml-auto">
              <div class="flex items-center gap-1.5">
                <div class="w-2 h-2 rounded-full bg-amber-400"></div>
                <span class="text-xs text-slate-500 dark:text-slate-400">{{ todoCount() }}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <div class="w-2 h-2 rounded-full bg-accent-cyan"></div>
                <span class="text-xs text-slate-500 dark:text-slate-400">{{ inProgressCount() }}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <div class="w-2 h-2 rounded-full bg-emerald-400"></div>
                <span class="text-xs text-slate-500 dark:text-slate-400">{{ doneCount() }}</span>
              </div>

              <!-- Keyboard shortcuts button -->
              <button
                (click)="showShortcuts.set(!showShortcuts())"
                class="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors
                       text-slate-400 hover:text-slate-600 hover:bg-slate-100
                       dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700"
                title="Keyboard shortcuts"
              >
                <kbd>?</kbd>
              </button>
            </div>
          </div>

          <!-- New task form -->
          @if (canCreateTask) {
            <div class="animate-slide-up" style="animation-delay: 100ms; opacity: 0">
              <app-task-form #taskForm />
            </div>
          }
        </div>
      </div>

      <!-- Main content -->
      <main id="main-content" role="main" class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        @if (tasksSvc.loading()) {
          <div class="flex items-center justify-center py-20">
            <div class="flex items-center gap-3 text-slate-400 dark:text-slate-500">
              <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span class="text-sm font-medium">Loading tasks...</span>
            </div>
          </div>
        } @else {
          <!-- Kanban board -->
          <div cdkDropListGroup
               class="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 animate-fade-in">

            <!-- TODO column -->
            <div class="flex flex-col">
              <div class="flex items-center gap-2 mb-3 px-1">
                <div class="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                <h2 class="font-display text-sm font-bold uppercase tracking-wider
                           text-slate-600 dark:text-slate-400">
                  Todo
                </h2>
                <span class="ml-auto text-xs font-mono px-1.5 py-0.5 rounded-md
                             bg-slate-200 text-slate-500
                             dark:bg-navy-600 dark:text-slate-400">
                  {{ todoTasks().length }}
                </span>
              </div>
              <div cdkDropList
                   [cdkDropListData]="todoTasks()"
                   (cdkDropListDropped)="onDrop($event, 'todo')"
                   class="flex-1 space-y-2 min-h-[120px] p-2 rounded-xl transition-colors
                          column-todo
                          bg-slate-100/50 dark:bg-navy-800/30">
                @for (task of todoTasks(); track task.id; let i = $index) {
                  <div [class.animate-slide-up]="playCardEntryAnimation()"
                       [style.animation-delay.ms]="playCardEntryAnimation() ? i * 40 : null"
                       [style.opacity]="playCardEntryAnimation() ? 0 : null">
                    <app-task-card
                      [task]="task"
                    />
                  </div>
                }
                @if (todoTasks().length === 0) {
                  <div class="flex items-center justify-center h-20 rounded-lg border-2 border-dashed
                              border-slate-200 dark:border-navy-600">
                    <span class="text-xs text-slate-400 dark:text-slate-600">Drop tasks here</span>
                  </div>
                }
              </div>
            </div>

            <!-- IN PROGRESS column -->
            <div class="flex flex-col">
              <div class="flex items-center gap-2 mb-3 px-1">
                <div class="w-2.5 h-2.5 rounded-full bg-accent-cyan"></div>
                <h2 class="font-display text-sm font-bold uppercase tracking-wider
                           text-slate-600 dark:text-slate-400">
                  In Progress
                </h2>
                <span class="ml-auto text-xs font-mono px-1.5 py-0.5 rounded-md
                             bg-slate-200 text-slate-500
                             dark:bg-navy-600 dark:text-slate-400">
                  {{ inProgressTasks().length }}
                </span>
              </div>
              <div cdkDropList
                   [cdkDropListData]="inProgressTasks()"
                   (cdkDropListDropped)="onDrop($event, 'in_progress')"
                   class="flex-1 space-y-2 min-h-[120px] p-2 rounded-xl transition-colors
                          column-active
                          bg-slate-100/50 dark:bg-navy-800/30">
                @for (task of inProgressTasks(); track task.id; let i = $index) {
                  <div [class.animate-slide-up]="playCardEntryAnimation()"
                       [style.animation-delay.ms]="playCardEntryAnimation() ? i * 40 + 80 : null"
                       [style.opacity]="playCardEntryAnimation() ? 0 : null">
                    <app-task-card
                      [task]="task"
                    />
                  </div>
                }
                @if (inProgressTasks().length === 0) {
                  <div class="flex items-center justify-center h-20 rounded-lg border-2 border-dashed
                              border-slate-200 dark:border-navy-600">
                    <span class="text-xs text-slate-400 dark:text-slate-600">Drop tasks here</span>
                  </div>
                }
              </div>
            </div>

            <!-- DONE column -->
            <div class="flex flex-col">
              <div class="flex items-center gap-2 mb-3 px-1">
                <div class="w-2.5 h-2.5 rounded-full bg-emerald-400"></div>
                <h2 class="font-display text-sm font-bold uppercase tracking-wider
                           text-slate-600 dark:text-slate-400">
                  Done
                </h2>
                <span class="ml-auto text-xs font-mono px-1.5 py-0.5 rounded-md
                             bg-slate-200 text-slate-500
                             dark:bg-navy-600 dark:text-slate-400">
                  {{ doneTasks().length }}
                </span>
              </div>
              <div cdkDropList
                   [cdkDropListData]="doneTasks()"
                   (cdkDropListDropped)="onDrop($event, 'done')"
                   class="flex-1 space-y-2 min-h-[120px] p-2 rounded-xl transition-colors
                          column-done
                          bg-slate-100/50 dark:bg-navy-800/30">
                @for (task of doneTasks(); track task.id; let i = $index) {
                  <div [class.animate-slide-up]="playCardEntryAnimation()"
                       [style.animation-delay.ms]="playCardEntryAnimation() ? i * 40 + 160 : null"
                       [style.opacity]="playCardEntryAnimation() ? 0 : null">
                    <app-task-card
                      [task]="task"
                    />
                  </div>
                }
                @if (doneTasks().length === 0) {
                  <div class="flex items-center justify-center h-20 rounded-lg border-2 border-dashed
                              border-slate-200 dark:border-navy-600">
                    <span class="text-xs text-slate-400 dark:text-slate-600">Drop tasks here</span>
                  </div>
                }
              </div>
            </div>
          </div>

          @if (totalTasks() === 0) {
            <div class="text-center py-16 animate-fade-in">
              <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4
                          bg-slate-100 dark:bg-navy-700">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p class="text-sm font-medium text-slate-500 dark:text-slate-400">No tasks yet</p>
              @if (canCreateTask) {
                <p class="text-xs mt-1 text-slate-400 dark:text-slate-600">
                  Create your first task above or press <kbd>N</kbd>
                </p>
              }
            </div>
          }
        }
      </main>

      <!-- Keyboard shortcuts modal -->
      @if (showShortcuts()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4"
             role="dialog" aria-modal="true" aria-label="Keyboard shortcuts"
             (click)="showShortcuts.set(false)" (keydown.escape)="showShortcuts.set(false)" tabindex="-1">
          <div class="absolute inset-0 bg-black/30 dark:bg-black/60"></div>
          <div class="relative rounded-2xl p-6 w-full max-w-sm animate-slide-up
                      bg-white shadow-xl border border-slate-200
                      dark:bg-navy-800 dark:shadow-2xl dark:border-navy-600"
               role="document"
               (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-display text-lg font-bold
                         text-slate-800 dark:text-slate-100">
                Keyboard Shortcuts
              </h3>
              <button (click)="showShortcuts.set(false)"
                      class="p-1 rounded-lg transition-colors
                             text-slate-400 hover:text-slate-600
                             dark:text-slate-500 dark:hover:text-slate-300">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </button>
            </div>
            <div class="space-y-3">
              @if (canCreateTask) {
                <div class="flex items-center justify-between">
                  <span class="text-sm text-slate-600 dark:text-slate-300">New task</span>
                  <kbd>N</kbd>
                </div>
              }
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-600 dark:text-slate-300">Toggle theme</span>
                <kbd>T</kbd>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-600 dark:text-slate-300">Show shortcuts</span>
                <kbd>?</kbd>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-600 dark:text-slate-300">Close modal</span>
                <kbd>Esc</kbd>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class TasksPageComponent implements OnInit {
  tasksSvc = inject(TasksService);
  auth = inject(AuthService);
  theme = inject(ThemeService);

  @ViewChild('taskForm') taskForm!: TaskFormComponent;

  categoryFilter = signal<string>('');
  showShortcuts = signal(false);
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

  ngOnInit() {
    this.tasksSvc.loadTasks();
    // Disable card entry animation after initial load so drag/reorder doesn't retrigger it.
    setTimeout(() => this.playCardEntryAnimation.set(false), 800);
  }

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

  /** Compute sortOrder so that a task inserted at dropIndex in the target list stays at that position. */
  private computeSortOrderForDrop(targetTasks: Task[], dropIndex: number): number {
    if (targetTasks.length === 0) return 0;
    if (dropIndex <= 0) return targetTasks[0].sortOrder - 1;
    if (dropIndex >= targetTasks.length) return targetTasks[targetTasks.length - 1].sortOrder + 1;
    const prev = targetTasks[dropIndex - 1].sortOrder;
    const next = targetTasks[dropIndex].sortOrder;
    return (prev + next) / 2;
  }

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

import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TasksPageComponent } from './tasks-page.component';
import { TasksService } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme.service';

function createAuthMock(role: 'owner' | 'admin' | 'viewer') {
  return {
    currentUser: jest.fn().mockReturnValue({ role, email: 'test@test.com' }),
    logout: jest.fn(),
  };
}

function createTasksMock(tasks: unknown[] = [], loading = false) {
  return {
    loadTasks: jest.fn(),
    loading: jest.fn().mockReturnValue(loading),
    tasks: jest.fn().mockReturnValue(tasks),
  };
}

function createThemeMock() {
  return {
    toggle: jest.fn(),
    isDark: jest.fn().mockReturnValue(false),
  };
}

describe('TasksPageComponent', () => {
  let fixture: ComponentFixture<TasksPageComponent>;
  let component: TasksPageComponent;
  let authMock: ReturnType<typeof createAuthMock>;
  let tasksMock: ReturnType<typeof createTasksMock>;
  let themeMock: ReturnType<typeof createThemeMock>;

  beforeEach(async () => {
    authMock = createAuthMock('admin');
    tasksMock = createTasksMock([], false);
    themeMock = createThemeMock();

    await TestBed.configureTestingModule({
      imports: [TasksPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authMock },
        { provide: TasksService, useValue: tasksMock },
        { provide: ThemeService, useValue: themeMock },
      ],
    }).compileComponents();
  });

  function createFixture(role: 'owner' | 'admin' | 'viewer', tasks: unknown[] = []) {
    authMock.currentUser.mockReturnValue({ role, email: 'test@test.com' });
    tasksMock.tasks.mockReturnValue(tasks);
    fixture = TestBed.createComponent(TasksPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createFixture('admin');
    expect(component).toBeTruthy();
  });

  describe('add task form visibility', () => {
    it('should show add task form when role is admin', () => {
      createFixture('admin');
      const el: HTMLElement = fixture.nativeElement;
      const form = el.querySelector('app-task-form');
      expect(form).toBeTruthy();
    });

    it('should show add task form when role is owner', () => {
      createFixture('owner');
      const el: HTMLElement = fixture.nativeElement;
      const form = el.querySelector('app-task-form');
      expect(form).toBeTruthy();
    });

    it('should hide add task form when role is viewer', () => {
      createFixture('viewer');
      const el: HTMLElement = fixture.nativeElement;
      const form = el.querySelector('app-task-form');
      expect(form).toBeNull();
    });
  });

  describe('empty state', () => {
    it('should show create CTA when role is admin and no tasks', () => {
      createFixture('admin', []);
      const el: HTMLElement = fixture.nativeElement;
      expect(el.textContent).toContain('Create your first task above or press');
    });

    it('should not show create CTA when role is viewer and no tasks', () => {
      createFixture('viewer', []);
      const el: HTMLElement = fixture.nativeElement;
      expect(el.textContent).not.toContain('Create your first task above or press');
      expect(el.textContent).toContain('No tasks yet');
    });
  });

  describe('keyboard shortcut N', () => {
    it('should no-op for viewer when pressing N', () => {
      createFixture('viewer', []);
      const el: HTMLElement = fixture.nativeElement;
      const formBefore = el.querySelector('app-task-form');

      const event = new KeyboardEvent('keydown', { key: 'n', bubbles: true });
      document.dispatchEvent(event);
      fixture.detectChanges();

      const formAfter = el.querySelector('app-task-form');
      expect(formBefore).toBeNull();
      expect(formAfter).toBeNull();
    });
  });

  describe('keyboard shortcut T', () => {
    it('should toggle theme when pressing T', () => {
      createFixture('admin');
      const event = new KeyboardEvent('keydown', { key: 't', bubbles: true });
      document.dispatchEvent(event);
      expect(themeMock.toggle).toHaveBeenCalled();
    });
  });

  describe('keyboard shortcut ?', () => {
    it('should open shortcuts modal when pressing ?', () => {
      createFixture('admin');
      expect(component.showShortcuts()).toBe(false);

      const event = new KeyboardEvent('keydown', { key: '?', bubbles: true });
      document.dispatchEvent(event);
      fixture.detectChanges();

      expect(component.showShortcuts()).toBe(true);
    });

    it('should close shortcuts modal when pressing ? again', () => {
      createFixture('admin');
      component.showShortcuts.set(true);

      const event = new KeyboardEvent('keydown', { key: '?', bubbles: true });
      document.dispatchEvent(event);
      fixture.detectChanges();

      expect(component.showShortcuts()).toBe(false);
    });
  });

  describe('keyboard shortcut Escape', () => {
    it('should close shortcuts modal when pressing Escape', () => {
      createFixture('admin');
      component.showShortcuts.set(true);
      fixture.detectChanges();

      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
      document.dispatchEvent(event);
      fixture.detectChanges();

      expect(component.showShortcuts()).toBe(false);
    });

    it('should be a no-op when modal is already closed', () => {
      createFixture('admin');
      expect(component.showShortcuts()).toBe(false);

      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
      document.dispatchEvent(event);
      fixture.detectChanges();

      expect(component.showShortcuts()).toBe(false);
    });
  });
});

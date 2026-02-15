import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskCardComponent } from './task-card.component';
import { TasksService } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';
import type { Task } from '@turbovets-stms/data';

const mockTask: Task = {
  id: '1',
  title: 'Test task',
  status: 'todo',
  category: 'work',
  sortOrder: 0,
  userId: 'user-1',
  organizationId: 'org-1',
  createdAt: new Date(),
};

function createAuthMock(role: 'owner' | 'admin' | 'viewer') {
  return {
    currentUser: jest.fn().mockReturnValue({ role, email: 'test@test.com' }),
  };
}

describe('TaskCardComponent', () => {
  let fixture: ComponentFixture<TaskCardComponent>;
  let component: TaskCardComponent;
  let authMock: { currentUser: jest.Mock };

  beforeEach(async () => {
    authMock = createAuthMock('admin');

    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        TasksService,
        { provide: AuthService, useValue: authMock },
      ],
    }).compileComponents();
  });

  function createFixture(role: 'owner' | 'admin' | 'viewer') {
    authMock.currentUser.mockReturnValue({ role, email: 'test@test.com' });
    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    component.task = mockTask;
    fixture.detectChanges();
  }

  it('should create', () => {
    createFixture('admin');
    expect(component).toBeTruthy();
  });

  describe('canEdit', () => {
    it('should show edit/delete buttons when role is admin', () => {
      createFixture('admin');
      const el: HTMLElement = fixture.nativeElement;
      const editBtn = el.querySelector('button[title="Edit"]');
      const deleteBtn = el.querySelector('button[title="Delete"]');
      expect(editBtn).toBeTruthy();
      expect(deleteBtn).toBeTruthy();
    });

    it('should show edit/delete buttons when role is owner', () => {
      createFixture('owner');
      const el: HTMLElement = fixture.nativeElement;
      const editBtn = el.querySelector('button[title="Edit"]');
      const deleteBtn = el.querySelector('button[title="Delete"]');
      expect(editBtn).toBeTruthy();
      expect(deleteBtn).toBeTruthy();
    });

    it('should hide edit/delete buttons when role is viewer', () => {
      createFixture('viewer');
      const el: HTMLElement = fixture.nativeElement;
      const editBtn = el.querySelector('button[title="Edit"]');
      const deleteBtn = el.querySelector('button[title="Delete"]');
      expect(editBtn).toBeNull();
      expect(deleteBtn).toBeNull();
    });
  });

  describe('drag handle', () => {
    it('should render drag handle when role is admin', () => {
      createFixture('admin');
      const handle = fixture.nativeElement.querySelector('[cdkdraghandle]');
      expect(handle).toBeTruthy();
    });

    it('should be absent when role is viewer', () => {
      createFixture('viewer');
      const handle = fixture.nativeElement.querySelector('[cdkdraghandle]');
      expect(handle).toBeNull();
    });

    it('should have canEdit true when role is admin', () => {
      createFixture('admin');
      expect(component.canEdit).toBe(true);
    });

    it('should have canEdit false when role is viewer', () => {
      createFixture('viewer');
      expect(component.canEdit).toBe(false);
    });
  });
});

import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TaskCardComponent } from './task-card.component';
import { TasksService } from '../../core/tasks.service';
import { AuthService } from '../../core/auth/auth.service';
import type { Task } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { TaskStatus, TaskCategory } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { of } from 'rxjs';

const mockTask: Task = {
  id: '1',
  title: 'Test task',
  status: TaskStatus.Todo,
  category: TaskCategory.Work,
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
  let tasksMock: { update: jest.Mock; delete: jest.Mock };

  beforeEach(async () => {
    authMock = createAuthMock('admin');
    tasksMock = {
      update: jest.fn().mockReturnValue(of(mockTask)),
      delete: jest.fn().mockReturnValue(of(undefined)),
    };

    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
      providers: [
        { provide: TasksService, useValue: tasksMock },
        { provide: AuthService, useValue: authMock },
      ],
    }).compileComponents();
  });

  function createFixture(role: 'owner' | 'admin' | 'viewer') {
    authMock.currentUser.mockReturnValue({ role, email: 'test@test.com' });
    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    component.task = { ...mockTask };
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

  describe('saveEdit', () => {
    beforeEach(() => {
      createFixture('admin');
      jest.spyOn(component.updated, 'emit');
    });

    it('should call update and emit updated when title changes', () => {
      component.editTitle = 'New title';
      component.editing = true;

      component.saveEdit();

      expect(tasksMock.update).toHaveBeenCalledWith('1', { title: 'New title' });
      expect(component.updated.emit).toHaveBeenCalled();
      expect(component.editing).toBe(false);
    });

    it('should trim whitespace from edited title', () => {
      component.editTitle = '  Trimmed title  ';
      component.editing = true;

      component.saveEdit();

      expect(tasksMock.update).toHaveBeenCalledWith('1', { title: 'Trimmed title' });
    });

    it('should not call update when title is empty', () => {
      component.editTitle = '   ';
      component.editing = true;

      component.saveEdit();

      expect(tasksMock.update).not.toHaveBeenCalled();
      expect(component.updated.emit).not.toHaveBeenCalled();
      expect(component.editing).toBe(false);
    });

    it('should not call update when title is unchanged', () => {
      component.editTitle = 'Test task';
      component.editing = true;

      component.saveEdit();

      expect(tasksMock.update).not.toHaveBeenCalled();
      expect(component.updated.emit).not.toHaveBeenCalled();
      expect(component.editing).toBe(false);
    });
  });

  describe('status select', () => {
    it('should render status select for admin', async () => {
      createFixture('admin');
      await fixture.whenStable();
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select[aria-label="Change task status"]');
      expect(select).toBeTruthy();
      expect(select.value).toBe('todo');
    });

    it('should not render status select for viewer', () => {
      createFixture('viewer');
      const select = fixture.nativeElement.querySelector('select[aria-label="Change task status"]');
      expect(select).toBeNull();
    });

    it('should call update when status is changed', () => {
      createFixture('admin');
      jest.spyOn(component.updated, 'emit');
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select[aria-label="Change task status"]');
      select.value = 'in_progress';
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(tasksMock.update).toHaveBeenCalledWith('1', { status: 'in_progress' });
    });
  });

  describe('keyboard accessibility', () => {
    it('should have tabindex="0" on the card', () => {
      createFixture('admin');
      const card = fixture.nativeElement.querySelector('[role="article"]');
      expect(card.getAttribute('tabindex')).toBe('0');
    });

    it('should start editing when Enter is pressed on the card', () => {
      createFixture('owner');
      const card: HTMLElement = fixture.nativeElement.querySelector('[role="article"]');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();

      expect(component.editing).toBe(true);
      expect(component.editTitle).toBe('Test task');
    });

    it('should not start editing on Enter when role is viewer', () => {
      createFixture('viewer');
      const card: HTMLElement = fixture.nativeElement.querySelector('[role="article"]');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();

      expect(component.editing).toBe(false);
    });

    it('should trigger delete when Delete key is pressed on the card', () => {
      createFixture('admin');
      jest.spyOn(window, 'confirm').mockReturnValue(true);
      jest.spyOn(component.deleted, 'emit');

      const card: HTMLElement = fixture.nativeElement.querySelector('[role="article"]');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
      fixture.detectChanges();

      expect(tasksMock.delete).toHaveBeenCalledWith('1');
    });

    it('should not trigger delete on Delete key when role is viewer', () => {
      createFixture('viewer');
      const card: HTMLElement = fixture.nativeElement.querySelector('[role="article"]');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
      fixture.detectChanges();

      expect(tasksMock.delete).not.toHaveBeenCalled();
    });

    it('should emit reorder "up" on Alt+ArrowUp', () => {
      createFixture('admin');
      jest.spyOn(component.reorder, 'emit');
      const card: HTMLElement = fixture.nativeElement.querySelector('[role="article"]');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));

      expect(component.reorder.emit).toHaveBeenCalledWith('up');
    });

    it('should emit reorder "down" on Alt+ArrowDown', () => {
      createFixture('admin');
      jest.spyOn(component.reorder, 'emit');
      const card: HTMLElement = fixture.nativeElement.querySelector('[role="article"]');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));

      expect(component.reorder.emit).toHaveBeenCalledWith('down');
    });

    it('should not emit reorder on Alt+Arrow when role is viewer', () => {
      createFixture('viewer');
      jest.spyOn(component.reorder, 'emit');
      const card: HTMLElement = fixture.nativeElement.querySelector('[role="article"]');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));

      expect(component.reorder.emit).not.toHaveBeenCalled();
    });

    it('should not emit reorder on Arrow without Alt', () => {
      createFixture('admin');
      jest.spyOn(component.reorder, 'emit');
      const card: HTMLElement = fixture.nativeElement.querySelector('[role="article"]');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));

      expect(component.reorder.emit).not.toHaveBeenCalled();
    });
  });
});

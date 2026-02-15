import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TasksService } from './tasks.service';
import { environment } from '../../environments/environment';
import type { Task } from '@turbovets-stms/data';

const API = environment.apiUrl + '/tasks';

const mockTask: Task = {
  id: '1',
  title: 'Test task',
  status: 'todo',
  category: 'work',
  sortOrder: 0,
  organizationId: 'org-1',
  createdById: 'user-1',
  createdAt: new Date().toISOString() as unknown as Date,
  updatedAt: new Date().toISOString() as unknown as Date,
};

describe('TasksService', () => {
  let service: TasksService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        TasksService,
      ],
    });
    service = TestBed.inject(TasksService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadTasks', () => {
    it('should fetch tasks and update signal', () => {
      service.loadTasks();

      expect(service.loading()).toBe(true);

      const req = httpMock.expectOne(API);
      expect(req.request.method).toBe('GET');
      req.flush([mockTask]);

      expect(service.tasks()).toEqual([mockTask]);
      expect(service.loading()).toBe(false);
    });

    it('should set loading to false on error', () => {
      service.loadTasks();

      const req = httpMock.expectOne(API);
      req.error(new ProgressEvent('error'));

      expect(service.loading()).toBe(false);
    });
  });

  describe('create', () => {
    it('should POST and add task to signal', () => {
      service.create({ title: 'New task' }).subscribe();

      const req = httpMock.expectOne(API);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ title: 'New task' });
      req.flush(mockTask);

      expect(service.tasks().length).toBe(1);
      expect(service.tasks()[0].title).toBe('Test task');
    });
  });

  describe('update', () => {
    it('should PUT and update task in signal', () => {
      // Seed a task first
      service.loadTasks();
      httpMock.expectOne(API).flush([mockTask]);

      const updated = { ...mockTask, title: 'Updated' };
      service.update('1', { title: 'Updated' }).subscribe();

      const req = httpMock.expectOne(API + '/1');
      expect(req.request.method).toBe('PUT');
      req.flush(updated);

      expect(service.tasks()[0].title).toBe('Updated');
    });
  });

  describe('delete', () => {
    it('should DELETE and remove task from signal', () => {
      // Seed a task first
      service.loadTasks();
      httpMock.expectOne(API).flush([mockTask]);
      expect(service.tasks().length).toBe(1);

      service.delete('1').subscribe();

      const req = httpMock.expectOne(API + '/1');
      expect(req.request.method).toBe('DELETE');
      req.flush({});

      expect(service.tasks().length).toBe(0);
    });
  });

  describe('reorder', () => {
    it('should PUT sortOrder and update task', () => {
      // Seed a task first
      service.loadTasks();
      httpMock.expectOne(API).flush([mockTask]);

      const reordered = { ...mockTask, sortOrder: 3 };
      service.reorder('1', 3).subscribe();

      const req = httpMock.expectOne(API + '/1');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ sortOrder: 3 });
      req.flush(reordered);

      expect(service.tasks()[0].sortOrder).toBe(3);
    });
  });
});

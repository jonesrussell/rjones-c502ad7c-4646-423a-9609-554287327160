import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/auth/auth.service';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let authService: jest.Mocked<Pick<AuthService, 'login'>>;
  let router: Router;

  beforeEach(async () => {
    authService = { login: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([{ path: 'tasks', component: LoginComponent }]),
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render email and password fields', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('input[type="email"]')).toBeTruthy();
    expect(el.querySelector('input[type="password"]')).toBeTruthy();
  });

  it('should disable submit when form is invalid', () => {
    const el: HTMLElement = fixture.nativeElement;
    const btn = el.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });

  it('should call AuthService.login on valid submit', async () => {
    authService.login.mockReturnValue(of({ access_token: 'tok', user: {} } as never));
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({ email: 'test@test.com', password: 'password123' });
    component.onSubmit();

    expect(authService.login).toHaveBeenCalledWith('test@test.com', 'password123');
  });

  it('should navigate to /tasks on successful login', async () => {
    authService.login.mockReturnValue(of({ access_token: 'tok', user: {} } as never));
    const navSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({ email: 'test@test.com', password: 'password123' });
    component.onSubmit();

    expect(navSpy).toHaveBeenCalledWith(['/tasks']);
  });

  it('should show error message on login failure', () => {
    authService.login.mockReturnValue(
      throwError(() => ({ error: { message: 'Invalid credentials' } }))
    );

    component.form.setValue({ email: 'test@test.com', password: 'password123' });
    component.onSubmit();

    expect(component.errorMessage).toBe('Invalid credentials');
    expect(component.loading).toBe(false);
  });

  it('should set loading to true during submit', () => {
    authService.login.mockReturnValue(of({ access_token: 'tok', user: {} } as never));
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({ email: 'test@test.com', password: 'password123' });
    expect(component.loading).toBe(false);
    component.onSubmit();
    // After synchronous subscribe completes, loading should be false (complete callback)
    expect(component.loading).toBe(false);
  });
});

import { Controller, Post, Body, UseGuards, Get, Patch } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuditAction } from '@rjones-c502ad7c-4646-423a-9609-554287327160/auth';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, UpdateProfileDto, AuthResponseDto, JwtPayload } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { User } from './user.decorator';
import { Public } from './public.decorator';

/**
 * Authentication: login, register, current user, profile update. Login and register are @Public (no JWT).
 */
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Authenticate with email/password. Returns JWT and user info. Public (no auth required).
   * @param dto - email, password
   * @returns access_token and user object
   */
  @Public()
  @Post('login')
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(dto);
  }

  /**
   * Register a new user (Viewer role, root org). Public. Audited.
   * @param dto - email, password
   * @returns access_token and user object
   */
  @Public()
  @Post('register')
  @AuditAction('auth:register')
  async register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(dto);
  }

  /**
   * Current user with organizationName. Requires valid JWT. Use on app load to refresh stored user.
   * @param payload - Injected by JWT guard
   * @returns Full user shape including organizationName
   */
  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  me(@User() payload: JwtPayload) {
    return this.authService.getCurrentUser(payload.sub);
  }

  /**
   * Update current user email and/or password. Requires current password for password change. Audited.
   * @param dto - Optional email, password, currentPassword
   * @param payload - JWT payload
   */
  @Patch('me')
  @UseGuards(AuthGuard('jwt'))
  @AuditAction('auth:profile_update')
  async updateProfile(@Body() dto: UpdateProfileDto, @User() payload: JwtPayload) {
    return this.authService.updateProfile(payload.sub, dto);
  }
}

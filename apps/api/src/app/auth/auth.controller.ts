import { Controller, Post, Body, UseGuards, Get, Patch } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuditAction } from '@turbovets-stms/auth';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, UpdateProfileDto, AuthResponseDto, JwtPayload } from '@turbovets-stms/data';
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
   * Current user from JWT payload. Requires valid JWT.
   * @param payload - Injected by JWT guard
   * @returns { id, email, organizationId, role }
   */
  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  me(@User() payload: JwtPayload) {
    return {
      id: payload.sub,
      email: payload.email,
      organizationId: payload.organizationId,
      role: payload.role,
    };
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

import { Controller, Post, Body, UseGuards, Get, Patch } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuditAction } from '@turbovets-stms/auth';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, UpdateProfileDto, AuthResponseDto, JwtPayload } from '@turbovets-stms/data';
import { User } from './user.decorator';
import { Public } from './public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(dto);
  }

  @Public()
  @Post('register')
  @AuditAction('auth:register')
  async register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(dto);
  }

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

  @Patch('me')
  @UseGuards(AuthGuard('jwt'))
  @AuditAction('auth:profile_update')
  async updateProfile(@Body() dto: UpdateProfileDto, @User() payload: JwtPayload) {
    return this.authService.updateProfile(payload.sub, dto);
  }
}

import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';
import { UserEntity } from '../../entities/user.entity';
import { JwtPayload, UserRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { AuthResponseDto } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { LoginDto, RegisterDto, UpdateProfileDto } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { OrganizationEntity } from '../../entities/organization.entity';

/**
 * Authentication: validate credentials, login (JWT), register, profile update. Uses Argon2 and JWT.
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>,
    private jwtService: JwtService
  ) {}

  /**
   * Validate email/password against stored hash. Used by login and (indirectly) by JWT strategy.
   * @param email - User email
   * @param password - Plain password
   * @returns User entity or null if invalid
   */
  async validateUser(email: string, password: string): Promise<UserEntity | null> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user || !(await argon2.verify(user.passwordHash, password))) {
      return null;
    }
    return user;
  }

  /**
   * Login: validate credentials and return JWT plus user info. Throws UnauthorizedException on invalid credentials.
   * @param dto - email, password
   * @returns access_token and user
   */
  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.validateUser(dto.email, dto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      organizationId: user.organizationId,
      role: user.role as UserRole,
    };
    const access_token = this.jwtService.sign(payload);
    const org = await this.orgRepo.findOne({
      where: { id: user.organizationId },
      select: ['name'],
    });
    return {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        organizationId: user.organizationId,
        organizationName: org?.name ?? '',
        role: user.role as UserRole,
        createdAt: user.createdAt,
      },
    };
  }

  /** Find user by ID. Used by JWT strategy and other services. */
  async findById(id: string): Promise<UserEntity | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  /**
   * Return current user with organizationName for GET /auth/me (e.g. dashboard refresh on load).
   */
  async getCurrentUser(userId: string): Promise<{ id: string; email: string; organizationId: string; organizationName: string; role: UserRole; createdAt: Date }> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');
    const org = await this.orgRepo.findOne({
      where: { id: user.organizationId },
      select: ['name'],
    });
    return {
      id: user.id,
      email: user.email,
      organizationId: user.organizationId,
      organizationName: org?.name ?? '',
      role: user.role as UserRole,
      createdAt: user.createdAt,
    };
  }

  /**
   * Update current user email and/or password. Requires currentPassword when changing password.
   * @param userId - Current user ID
   * @param dto - Optional email, password, currentPassword
   * @returns Updated user shape (no password)
   */
  async updateProfile(
    userId: string,
    dto: UpdateProfileDto
  ): Promise<{ id: string; email: string; organizationId: string; organizationName: string; role: UserRole; createdAt: Date }> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');
    if (dto.email !== undefined) {
      const existing = await this.userRepo.findOne({ where: { email: dto.email } });
      if (existing && existing.id !== userId) {
        throw new ConflictException('Email already in use');
      }
      user.email = dto.email;
    }
    if (dto.password !== undefined) {
      if (!dto.currentPassword || !(await argon2.verify(user.passwordHash, dto.currentPassword))) {
        throw new UnauthorizedException('Current password is required and must be correct');
      }
      user.passwordHash = await argon2.hash(dto.password);
    }
    const saved = await this.userRepo.save(user);
    const org = await this.orgRepo.findOne({
      where: { id: saved.organizationId },
      select: ['name'],
    });
    return {
      id: saved.id,
      email: saved.email,
      organizationId: saved.organizationId,
      organizationName: org?.name ?? '',
      role: saved.role as UserRole,
      createdAt: saved.createdAt,
    };
  }

  /**
   * Register new user (Viewer role, root org). Throws ConflictException if email exists.
   * @param dto - email, password
   * @returns access_token and user
   */
  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }
    let rootOrg = await this.orgRepo.findOne({ where: { parentId: null } });
    if (!rootOrg) {
      rootOrg = this.orgRepo.create({ name: 'Root Org', parentId: null });
      rootOrg = await this.orgRepo.save(rootOrg);
    }
    const hash = await argon2.hash(dto.password);
    const user = this.userRepo.create({
      email: dto.email,
      passwordHash: hash,
      organizationId: rootOrg.id,
      role: UserRole.Viewer,
    });
    const saved = await this.userRepo.save(user);
    const payload: JwtPayload = {
      sub: saved.id,
      email: saved.email,
      organizationId: saved.organizationId,
      role: saved.role as UserRole,
    };
    const access_token = this.jwtService.sign(payload);
    return {
      access_token,
      user: {
        id: saved.id,
        email: saved.email,
        organizationId: saved.organizationId,
        organizationName: rootOrg.name,
        role: saved.role as UserRole,
        createdAt: saved.createdAt,
      },
    };
  }
}

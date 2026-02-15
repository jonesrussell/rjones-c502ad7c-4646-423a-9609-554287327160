import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity } from '../../entities/user.entity';
import { JwtPayload, UserRole } from '@turbovets-stms/data';
import { AuthResponseDto } from '@turbovets-stms/data';
import { LoginDto, RegisterDto, UpdateProfileDto } from '@turbovets-stms/data';
import { OrganizationEntity } from '../../entities/organization.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>,
    private jwtService: JwtService
  ) {}

  async validateUser(email: string, password: string): Promise<UserEntity | null> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return null;
    }
    return user;
  }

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
    return {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        organizationId: user.organizationId,
        role: user.role as UserRole,
        createdAt: user.createdAt,
      },
    };
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto
  ): Promise<{ id: string; email: string; organizationId: string; role: UserRole; createdAt: Date }> {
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
      if (!dto.currentPassword || !(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
        throw new UnauthorizedException('Current password is required and must be correct');
      }
      user.passwordHash = await bcrypt.hash(dto.password, 10);
    }
    const saved = await this.userRepo.save(user);
    return {
      id: saved.id,
      email: saved.email,
      organizationId: saved.organizationId,
      role: saved.role as UserRole,
      createdAt: saved.createdAt,
    };
  }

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
    const hash = await bcrypt.hash(dto.password, 10);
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
        role: saved.role as UserRole,
        createdAt: saved.createdAt,
      },
    };
  }
}

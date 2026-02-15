import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UserEntity } from '../../entities/user.entity';
import { OrganizationEntity } from '../../entities/organization.entity';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  const mockUserRepo = {
    findOne: jest.fn(),
    create: jest.fn((dto) => dto),
    save: jest.fn((e) => Promise.resolve({ ...e, id: 'new-id' })),
  };
  const mockOrgRepo = {
    findOne: jest.fn(),
    create: jest.fn((dto) => dto),
    save: jest.fn((e) => Promise.resolve({ ...e, id: 'org-1' })),
  };
  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-jwt-token'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(UserEntity), useValue: mockUserRepo },
        { provide: getRepositoryToken(OrganizationEntity), useValue: mockOrgRepo },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
  });

  it('should reject invalid credentials', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);
    await expect(
      service.login({ email: 'bad@example.com', password: 'wrong' })
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should return JWT and user on valid login', async () => {
    const hashed = await bcrypt.hash('owner123', 10);
    mockUserRepo.findOne.mockResolvedValue({
      id: 'uid-1',
      email: 'owner@example.com',
      passwordHash: hashed,
      organizationId: 'org-1',
      role: 'owner',
      createdAt: new Date(),
    });
    const result = await service.login({
      email: 'owner@example.com',
      password: 'owner123',
    });
    expect(result.access_token).toBe('mock-jwt-token');
    expect(result.user.email).toBe('owner@example.com');
  });
});

import { IsEmail, IsOptional, IsString, MinLength, MaxLength, ValidateIf } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(128)
  password?: string;

  @ValidateIf((o) => o.password !== undefined)
  @IsString()
  currentPassword?: string;
}

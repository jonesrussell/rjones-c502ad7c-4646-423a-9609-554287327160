import { IsEmail, IsString, MinLength } from 'class-validator';

/** Login request body: email and password (min 6 chars). */
export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

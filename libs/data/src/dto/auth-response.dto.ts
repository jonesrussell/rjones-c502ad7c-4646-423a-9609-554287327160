import { User } from '../interfaces/user.interface';

export interface AuthResponseDto {
  access_token: string;
  user: User;
}

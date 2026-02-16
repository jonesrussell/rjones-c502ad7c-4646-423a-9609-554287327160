import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { JwtPayload } from '@turbovets-stms/data';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private config: ConfigService,
    private authService: AuthService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET', 'dev-secret-change-in-production'),
    });
  }

  /**
   * Called after Passport verifies the JWT signature and expiration.
   * Re-checks the user still exists in DB (guards against deleted/disabled users
   * holding a valid token). Returns the JWT payload as request.user.
   */
  async validate(payload: JwtPayload): Promise<JwtPayload> {
    const user = await this.authService.findById(payload.sub);
    if (!user) throw new UnauthorizedException();
    return payload;
  }
}

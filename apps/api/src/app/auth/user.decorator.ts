import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

export const User = createParamDecorator(
  (data: keyof JwtPayload | undefined, ctx: ExecutionContext): JwtPayload | string => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as JwtPayload;
    return data ? (user?.[data] as string) : user;
  }
);

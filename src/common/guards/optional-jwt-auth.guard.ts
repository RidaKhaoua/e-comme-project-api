import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = any>(
    err: any,
    user: TUser | false | null,
    info: any,
    context: ExecutionContext,
  ): TUser | null {
    const request = context.switchToHttp().getRequest();

    const hasAuthorizationHeader =
      !!request.headers.authorization;

    if (!hasAuthorizationHeader) {
      return null;
    }

    if (err || !user) {
      throw err || new UnauthorizedException();
    }

    return user;
  }
}
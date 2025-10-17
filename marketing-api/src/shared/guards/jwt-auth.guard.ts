import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class JwtAuthGuard {
  constructor(
    private reflector: Reflector,
    private jwtService: JwtService,
    private configService: ConfigService
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException("رمز الدخول مطلوب");
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new UnauthorizedException("رمز الدخول غير صالح");
    }

    try {
      const payload = this.jwtService.verify(token, {
        secret:
          this.configService.get<string>("JWT_SECRET") || "admin-secret-key",
      });

      request.user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException("رمز الدخول غير صالح");
    }
  }
}

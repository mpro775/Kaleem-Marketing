import { IsString, MinLength } from "class-validator";

export class AdminLoginDto {
  @IsString()
  @MinLength(6, { message: "كلمة المرور يجب أن تكون على الأقل 6 أحرف" })
  password!: string;
}

export class AdminAuthResponse {
  success: boolean;
  token?: string;
  message: string;
  user?: {
    id: string;
    role: string;
  };
}

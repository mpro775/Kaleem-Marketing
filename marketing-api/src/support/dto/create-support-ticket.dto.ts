import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  IsUrl,
} from "class-validator";

export enum ContactTopic {
  SALES = "sales",
  SUPPORT = "support",
  BILLING = "billing",
  PARTNERSHIP = "partnership",
}

const MAX_NAME_LENGTH = 120;
const MAX_PHONE_LENGTH = 40;
const MAX_SUBJECT_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;

export class CreateSupportTicketDto {
  @IsString()
  @MinLength(2, { message: "الاسم يجب أن يكون على الأقل حرفين" })
  @MaxLength(MAX_NAME_LENGTH, {
    message: `الاسم يجب أن يكون أقل من ${MAX_NAME_LENGTH} حرف`,
  })
  name!: string;

  @IsEmail({}, { message: "بريد إلكتروني غير صالح" })
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(MAX_PHONE_LENGTH, {
    message: `رقم الهاتف يجب أن يكون أقل من ${MAX_PHONE_LENGTH} حرف`,
  })
  phone?: string;

  @IsEnum(ContactTopic, { message: "نوع الطلب غير صالح" })
  topic!: ContactTopic;

  @IsString()
  @MinLength(5, { message: "الموضوع يجب أن يكون على الأقل 5 أحرف" })
  @MaxLength(MAX_SUBJECT_LENGTH, {
    message: `الموضوع يجب أن يكون أقل من ${MAX_SUBJECT_LENGTH} حرف`,
  })
  subject!: string;

  @IsString()
  @MinLength(20, { message: "الرسالة يجب أن تكون على الأقل 20 حرف" })
  @MaxLength(MAX_MESSAGE_LENGTH, {
    message: `الرسالة يجب أن تكون أقل من ${MAX_MESSAGE_LENGTH} حرف`,
  })
  message!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: "اسم الشركة يجب أن يكون أقل من 500 حرف" })
  company?: string;

  @IsOptional()
  @IsUrl({}, { message: "رابط الموقع غير صالح" })
  website?: string;

  // UTM tracking for marketing attribution
  @IsOptional()
  @IsString()
  utm_source?: string;

  @IsOptional()
  @IsString()
  utm_medium?: string;

  @IsOptional()
  @IsString()
  utm_campaign?: string;

  @IsOptional()
  @IsString()
  utm_term?: string;

  @IsOptional()
  @IsString()
  utm_content?: string;

  @IsOptional()
  @IsString()
  pageUrl?: string;

  @IsOptional()
  @IsString()
  referrer?: string;
}

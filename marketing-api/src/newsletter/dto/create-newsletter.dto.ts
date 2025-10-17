import {
  IsEmail,
  IsOptional,
  IsString,
  IsEnum,
  IsBoolean,
} from "class-validator";

export enum NewsletterFrequency {
  WEEKLY = "weekly",
  MONTHLY = "monthly",
  QUARTERLY = "quarterly",
  NONE = "none", // Unsubscribed
}

export enum NewsletterTopic {
  PRODUCT_UPDATES = "product_updates",
  TIPS_AND_TRICKS = "tips_and_tricks",
  INDUSTRY_NEWS = "industry_news",
  PROMOTIONS = "promotions",
  ALL = "all",
}

export class CreateNewsletterDto {
  @IsEmail({}, { message: "بريد إلكتروني غير صالح" })
  email!: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsEnum(NewsletterFrequency, { message: "تردد غير صالح" })
  frequency!: NewsletterFrequency;

  @IsEnum(NewsletterTopic, { message: "موضوع غير صالح" })
  topics!: NewsletterTopic;

  @IsOptional()
  @IsBoolean()
  subscribed?: boolean;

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
  pageUrl?: string;

  @IsOptional()
  @IsString()
  referrer?: string;
}

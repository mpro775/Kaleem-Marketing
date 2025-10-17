import { Body, Controller, Headers, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { CreateWaitlistLeadDto } from './dto/create-waitlist-lead.dto';
import { WaitlistService } from './waitlist.service';

const MS_PER_SECOND = 1000;

@Controller('api/public/waitlist-leads')
export class WaitlistController {
  constructor(private readonly service: WaitlistService) {}

  @Post()
  @Throttle({ default: { limit: 20, ttl: 60 * 60 * MS_PER_SECOND } }) // 20/ساعة/IP
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateWaitlistLeadDto,
    @Req() req: Request,
    @Headers('cf-turnstile-token') captchaToken?: string,
  ): Promise<{ id: string; createdAt: Date }> {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim()
      || req.socket.remoteAddress || undefined;
    const userAgent = req.headers['user-agent'];

    const metadata: { ip?: string; userAgent?: string; captchaToken?: string } = {};
    if (ip) metadata.ip = ip;
    if (userAgent) metadata.userAgent = userAgent;
    if (captchaToken) metadata.captchaToken = captchaToken;

    return this.service.create(dto, metadata);
  }
}

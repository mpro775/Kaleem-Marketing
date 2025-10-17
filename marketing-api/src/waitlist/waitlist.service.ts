import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { CreateWaitlistLeadDto } from './dto/create-waitlist-lead.dto';
import { WaitlistLead } from './schemas/waitlist-lead.schema';

const MS_PER_SECOND = 1000;
const ONE_DAY_MS = 24 * 60 * 60 * MS_PER_SECOND;
const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

@Injectable()
export class WaitlistService {
  constructor(@InjectModel(WaitlistLead.name) private model: Model<WaitlistLead>) {}

  private async verifyTurnstile(token?: string, ip?: string) {
    if (!process.env.TURNSTILE_SECRET) return;
    if (!token) throw new BadRequestException('captcha_failed');

    const form = new URLSearchParams();
    form.set('secret', process.env.TURNSTILE_SECRET);
    form.set('response', token);
    if (ip) form.set('remoteip', ip);

    const { data } = await axios.post(TURNSTILE_VERIFY_URL, form);
    if (!data?.success) throw new BadRequestException('captcha_failed');
  }

  async create(
    dto: CreateWaitlistLeadDto,
    meta: { ip?: string; userAgent?: string; captchaToken?: string },
  ): Promise<{ id: string; createdAt: Date }> {
    if (dto.company && dto.company.trim().length > 0) {
      throw new BadRequestException('Rejected');
    }

    await this.verifyTurnstile(meta.captchaToken, meta.ip);

    const since = new Date(Date.now() - ONE_DAY_MS);
    const dup = await this.model.findOne({
      email: dto.email.toLowerCase(),
      createdAt: { $gte: since },
    }).lean();
    if (dup) throw new ConflictException('Duplicate');

    const created = await this.model.create({
      ...dto,
      email: dto.email.toLowerCase(),
      ip: meta.ip,
      userAgent: meta.userAgent,
    });

    return { id: String(created._id), createdAt: (created as any).createdAt as Date };
  }
}

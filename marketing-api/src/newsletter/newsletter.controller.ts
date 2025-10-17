import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { Request } from "express";
import { NewsletterService } from "./newsletter.service";
import { CreateNewsletterDto } from "./dto/create-newsletter.dto";

@Controller("api/public/newsletter")
@UseGuards(ThrottlerGuard)
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Post("subscribe")
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 requests per minute per IP
  @HttpCode(HttpStatus.CREATED)
  async subscribe(
    @Body() dto: CreateNewsletterDto,
    @Req() req: Request
  ): Promise<{
    success: true;
    id: string;
    email: string;
    subscribed: boolean;
    message: string;
  }> {
    // Extract IP address and user agent for tracking
    const ip =
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
      req.socket.remoteAddress ||
      undefined;

    const userAgent = req.headers["user-agent"];

    // Extract UTM parameters and metadata
    const url = new URL(req.url, `http://${req.headers.host}`);
    const metadata = {
      utm_source: url.searchParams.get("utm_source"),
      utm_medium: url.searchParams.get("utm_medium"),
      utm_campaign: url.searchParams.get("utm_campaign"),
      pageUrl: req.headers.referer,
      referrer: req.headers.referer,
      ip,
      userAgent,
    };

    try {
      const result = await this.newsletterService.subscribeToNewsletter(
        dto,
        metadata
      );

      return {
        success: true,
        id: result.id,
        email: result.email,
        subscribed: result.subscribed,
        message:
          "تم الاشتراك بنجاح! يرجى التحقق من بريدك الإلكتروني لتأكيد الاشتراك.",
      };
    } catch (error) {
      throw error; // Global error handler will format this
    }
  }

  @Get("verify")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async verifyEmail(@Query("token") token: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      await this.newsletterService.verifyEmail(token);

      return {
        success: true,
        message: "تم تأكيد اشتراكك بنجاح! شكراً لك.",
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || "رمز التحقق غير صالح",
      };
    }
  }

  @Post("unsubscribe")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async unsubscribe(@Body() body: { email: string; reason?: string }): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      await this.newsletterService.unsubscribe(body.email, body.reason);

      return {
        success: true,
        message: "تم إلغاء اشتراكك بنجاح. يمكنك الاشتراك مرة أخرى في أي وقت.",
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || "حدث خطأ أثناء إلغاء الاشتراك",
      };
    }
  }

  // Admin endpoints for managing campaigns
  @Post("campaigns/follow-up")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async createFollowUpCampaign(
    @Body() body: { days: number; templateName?: string }
  ): Promise<{
    success: boolean;
    campaignId: string;
    message: string;
  }> {
    try {
      const campaignId = await this.newsletterService.createFollowUpCampaign(
        body.days,
        body.templateName || "default"
      );

      return {
        success: true,
        campaignId,
        message: `تم إنشاء حملة المتابعة لليوم ${body.days}`,
      };
    } catch (error) {
      return {
        success: false,
        campaignId: "",
        message: error.message || "حدث خطأ أثناء إنشاء الحملة",
      };
    }
  }

  @Post("campaigns/newsletter")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async createNewsletter(
    @Body() body: { issueNumber: number; content: string }
  ): Promise<{
    success: boolean;
    campaignId: string;
    message: string;
  }> {
    try {
      const campaignId = await this.newsletterService.createNewsletter(
        body.issueNumber,
        body.content
      );

      return {
        success: true,
        campaignId,
        message: `تم إنشاء النشرة الإخبارية العدد ${body.issueNumber}`,
      };
    } catch (error) {
      return {
        success: false,
        campaignId: "",
        message: error.message || "حدث خطأ أثناء إنشاء النشرة",
      };
    }
  }

  @Get("campaigns/:campaignId/stats")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async getCampaignStats(@Param("campaignId") campaignId: string): Promise<{
    success: boolean;
    stats?: any;
    message?: string;
  }> {
    try {
      const stats = await this.newsletterService.getCampaignStats(campaignId);

      return {
        success: true,
        stats,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || "حدث خطأ أثناء جلب إحصائيات الحملة",
      };
    }
  }

  // Webhook endpoints for email service providers (SendGrid, etc.)
  @Post("webhooks/sendgrid")
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  async handleSendGridWebhook(
    @Body() webhookData: any
  ): Promise<{ success: boolean }> {
    // Handle SendGrid webhooks for tracking opens, clicks, bounces, etc.
    // This would update campaign and subscriber statistics

    try {
      // Process webhook data and update relevant records
      // For now, just log the webhook
      console.log("SendGrid webhook received:", webhookData);

      return { success: true };
    } catch (error) {
      console.error("Error processing SendGrid webhook:", error);
      return { success: false };
    }
  }

  @Post("webhooks/mailgun")
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  async handleMailgunWebhook(
    @Body() webhookData: any
  ): Promise<{ success: boolean }> {
    // Handle Mailgun webhooks for tracking
    try {
      console.log("Mailgun webhook received:", webhookData);
      return { success: true };
    } catch (error) {
      console.error("Error processing Mailgun webhook:", error);
      return { success: false };
    }
  }
}

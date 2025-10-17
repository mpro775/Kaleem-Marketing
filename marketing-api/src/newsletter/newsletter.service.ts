import {
  Injectable,
  BadRequestException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import {
  NewsletterSubscriber,
  NewsletterSubscriberDocument,
} from "./schemas/newsletter-subscriber.schema";
import {
  EmailCampaign,
  EmailCampaignDocument,
  CampaignStatus,
  CampaignType,
} from "./schemas/email-campaign.schema";
import { CreateNewsletterDto } from "./dto/create-newsletter.dto";
import { EmailService } from "../shared/services/email.service";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class NewsletterService {
  private readonly logger = new Logger(NewsletterService.name);

  constructor(
    @InjectModel(NewsletterSubscriber.name)
    private subscriberModel: Model<NewsletterSubscriberDocument>,
    @InjectModel(EmailCampaign.name)
    private campaignModel: Model<EmailCampaignDocument>,
    private emailService: EmailService,
    private configService: ConfigService
  ) {}

  // Newsletter Subscription Management
  async subscribeToNewsletter(
    dto: CreateNewsletterDto,
    metadata?: any
  ): Promise<{
    id: string;
    email: string;
    subscribed: boolean;
    verificationToken: string;
  }> {
    try {
      // Check if already subscribed
      const existing = await this.subscriberModel.findOne({
        email: dto.email.toLowerCase(),
      });

      if (existing && existing.subscribed) {
        throw new BadRequestException(
          "البريد الإلكتروني مشترك بالفعل في النشرة"
        );
      }

      // Generate verification token
      const verificationToken = this.generateVerificationToken();

      const subscriber = existing || new this.subscriberModel();

      subscriber.email = dto.email.toLowerCase();
      subscriber.name = dto.name;
      subscriber.frequency = dto.frequency;
      subscriber.topics = dto.topics;
      subscriber.subscribed = dto.subscribed ?? true;
      subscriber.verified = false;
      subscriber.verificationToken = verificationToken;

      // UTM tracking
      if (metadata) {
        subscriber.utm_source = metadata.utm_source;
        subscriber.utm_medium = metadata.utm_medium;
        subscriber.utm_campaign = metadata.utm_campaign;
        subscriber.pageUrl = metadata.pageUrl;
        subscriber.referrer = metadata.referrer;
        subscriber.ip = metadata.ip;
        subscriber.userAgent = metadata.userAgent;
      }

      await subscriber.save();

      // Send verification email
      await this.sendVerificationEmail(subscriber);

      this.logger.log(`تم اشتراك جديد في النشرة: ${dto.email}`);

      return {
        id: String(subscriber._id),
        email: subscriber.email,
        subscribed: subscriber.subscribed,
        verificationToken,
      };
    } catch (error) {
      this.logger.error("خطأ في اشتراك النشرة:", error);
      throw error;
    }
  }

  async verifyEmail(token: string): Promise<boolean> {
    const subscriber = await this.subscriberModel.findOne({
      verificationToken: token,
    });

    if (!subscriber) {
      throw new NotFoundException("رمز التحقق غير صالح");
    }

    subscriber.verified = true;
    subscriber.verificationToken = undefined;
    await subscriber.save();

    this.logger.log(`تم التحقق من البريد: ${subscriber.email}`);
    return true;
  }

  async unsubscribe(email: string, reason?: string): Promise<boolean> {
    const subscriber = await this.subscriberModel.findOne({
      email: email.toLowerCase(),
    });

    if (!subscriber) {
      throw new NotFoundException("البريد الإلكتروني غير موجود");
    }

    subscriber.subscribed = false;
    subscriber.unsubscribedAt = new Date();

    if (reason) {
      subscriber.customFields = subscriber.customFields || new Map();
      subscriber.customFields.set("unsubscribe_reason", reason);
    }

    await subscriber.save();

    this.logger.log(`تم إلغاء اشتراك البريد: ${email}`);
    return true;
  }

  // Campaign Management
  async createCampaign(
    campaignData: {
      name: string;
      subject: string;
      type: CampaignType;
      htmlContent: string;
      textContent?: string;
      targetFilters?: any;
      scheduledAt?: Date;
      fromEmail?: string;
      fromName?: string;
    },
    createdBy: string
  ): Promise<{ id: string; campaignId: string }> {
    try {
      const campaign = new this.campaignModel({
        ...campaignData,
        status: campaignData.scheduledAt
          ? CampaignStatus.SCHEDULED
          : CampaignStatus.DRAFT,
        fromEmail:
          campaignData.fromEmail || this.configService.get("FROM_EMAIL"),
        fromName: campaignData.fromName || this.configService.get("FROM_NAME"),
        createdBy,
        trackOpens: true,
        trackClicks: true,
        includeUnsubscribe: true,
      });

      await campaign.save();

      // Calculate target recipients
      await this.calculateCampaignRecipients(campaign);

      this.logger.log(`تم إنشاء حملة بريدية: ${campaign.name}`);

      return {
        id: String(campaign._id),
        campaignId: campaign._id.toString(),
      };
    } catch (error) {
      this.logger.error("خطأ في إنشاء الحملة:", error);
      throw error;
    }
  }

  async sendCampaign(
    campaignId: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      const campaign = await this.campaignModel.findById(campaignId);
      if (!campaign) {
        throw new NotFoundException("الحملة غير موجودة");
      }

      if (
        campaign.status !== CampaignStatus.DRAFT &&
        campaign.status !== CampaignStatus.SCHEDULED
      ) {
        throw new BadRequestException("لا يمكن إرسال هذه الحملة");
      }

      campaign.status = CampaignStatus.SENDING;
      await campaign.save();

      // Get target subscribers
      const subscribers = await this.getCampaignRecipients(campaign);

      campaign.totalRecipients = subscribers.length;
      await campaign.save();

      // Send emails
      let sentCount = 0;
      const errors: string[] = [];

      for (const subscriber of subscribers) {
        try {
          const personalizedContent = this.personalizeContent(
            campaign,
            subscriber
          );
          const sent = await this.emailService.sendEmail(
            subscriber.email,
            personalizedContent
          );

          if (sent) {
            sentCount++;
            campaign.sentCount++;

            // Track event
            campaign.events = campaign.events || [];
            campaign.events.push({
              email: subscriber.email,
              timestamp: new Date(),
              event: "sent",
            });

            // Update subscriber stats
            subscriber.emailsSent++;
            subscriber.lastEmailSent = new Date();
            await subscriber.save();
          }
        } catch (error) {
          errors.push(`${subscriber.email}: ${error.message}`);
          this.logger.error(
            `فشل في إرسال البريد إلى ${subscriber.email}:`,
            error
          );
        }
      }

      campaign.status = CampaignStatus.SENT;
      campaign.sentAt = new Date();
      await campaign.save();

      this.logger.log(
        `تم إرسال الحملة ${campaign.name} إلى ${sentCount}/${subscribers.length} مشترك`
      );

      return {
        success: true,
        message: `تم إرسال الحملة إلى ${sentCount} من ${subscribers.length} مشترك`,
      };
    } catch (error) {
      this.logger.error("خطأ في إرسال الحملة:", error);
      throw error;
    }
  }

  async getCampaignStats(campaignId: string): Promise<any> {
    const campaign = await this.campaignModel.findById(campaignId);
    if (!campaign) {
      throw new NotFoundException("الحملة غير موجودة");
    }

    return {
      campaign: {
        id: campaign._id,
        name: campaign.name,
        type: campaign.type,
        status: campaign.status,
        totalRecipients: campaign.totalRecipients,
        sentCount: campaign.sentCount,
        deliveredCount: campaign.deliveredCount,
        openedCount: campaign.openedCount,
        clickedCount: campaign.clickedCount,
        bouncedCount: campaign.bouncedCount,
        unsubscribedCount: campaign.unsubscribedCount,
      },
      metrics: {
        deliveryRate:
          campaign.totalRecipients > 0
            ? (campaign.deliveredCount / campaign.totalRecipients) * 100
            : 0,
        openRate:
          campaign.deliveredCount > 0
            ? (campaign.openedCount / campaign.deliveredCount) * 100
            : 0,
        clickRate:
          campaign.deliveredCount > 0
            ? (campaign.clickedCount / campaign.deliveredCount) * 100
            : 0,
        bounceRate:
          campaign.sentCount > 0
            ? (campaign.bouncedCount / campaign.sentCount) * 100
            : 0,
        unsubscribeRate:
          campaign.sentCount > 0
            ? (campaign.unsubscribedCount / campaign.sentCount) * 100
            : 0,
      },
    };
  }

  // Follow-up Campaigns for Waitlist Users
  async createFollowUpCampaign(
    targetDays: number,
    templateName: string
  ): Promise<string> {
    // Get users who joined waitlist X days ago but haven't converted
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() - targetDays);

    // This would integrate with waitlist data
    // For now, we'll create a generic follow-up campaign
    const campaignData = {
      name: `متابعة تلقائية - يوم ${targetDays}`,
      subject: "كيف حالك؟ هل ما زلت مهتماً بكليم؟",
      type: CampaignType.FOLLOW_UP,
      htmlContent: this.getFollowUpTemplate(targetDays),
      scheduledAt: new Date(),
    };

    const campaign = await this.createCampaign(campaignData, "system");
    await this.sendCampaign(campaign.id);

    return campaign.id;
  }

  // Newsletter Management
  async createNewsletter(
    issueNumber: number,
    content: string
  ): Promise<string> {
    const campaignData = {
      name: `النشرة الإخبارية - العدد ${issueNumber}`,
      subject: `النشرة الإخبارية من كليم - العدد ${issueNumber}`,
      type: CampaignType.NEWSLETTER,
      htmlContent: this.getNewsletterTemplate(issueNumber, content),
      scheduledAt: new Date(),
    };

    const campaign = await this.createCampaign(campaignData, "system");
    await this.sendCampaign(campaign.id);

    return campaign.id;
  }

  // Helper methods
  private generateVerificationToken(): string {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  }

  private async sendVerificationEmail(
    subscriber: NewsletterSubscriberDocument
  ): Promise<boolean> {
    const verificationUrl = `${this.configService.get("FRONTEND_URL")}/newsletter/verify?token=${subscriber.verificationToken}`;

    const template = {
      subject: "تأكيد اشتراكك في النشرة الإخبارية - كليم",
      html: `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <title>تأكيد الاشتراك</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; direction: rtl; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; }
            .header h1 { color: white; margin: 0; font-size: 24px; }
            .content { padding: 30px; }
            .button { display: inline-block; background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
            .footer { background-color: #343a40; color: white; padding: 20px; text-align: center; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>تأكيد اشتراكك في النشرة الإخبارية</h1>
            </div>
            <div class="content">
              <p>شكراً لاشتراكك في نشرة كليم الإخبارية!</p>
              <p>يرجى النقر على الرابط التالي لتأكيد اشتراكك:</p>
              <a href="${verificationUrl}" class="button">تأكيد الاشتراك</a>
              <p>إذا لم تقم بالاشتراك، يمكنك تجاهل هذا البريد.</p>
            </div>
            <div class="footer">
              <p>كليم - مساعد متاجر ذكي بالعربية</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    return this.emailService.sendEmail(subscriber.email, template);
  }

  private async calculateCampaignRecipients(
    campaign: EmailCampaignDocument
  ): Promise<void> {
    // Calculate total recipients based on filters
    const query: any = { subscribed: true, verified: true };

    if (campaign.targetFilters) {
      if (campaign.targetFilters.frequency) {
        query.frequency = campaign.targetFilters.frequency;
      }
      if (campaign.targetFilters.topics) {
        query.topics = campaign.targetFilters.topics;
      }
    }

    campaign.totalRecipients = await this.subscriberModel.countDocuments(query);
  }

  private async getCampaignRecipients(
    campaign: EmailCampaignDocument
  ): Promise<NewsletterSubscriberDocument[]> {
    const query: any = { subscribed: true, verified: true };

    if (campaign.targetFilters) {
      if (campaign.targetFilters.frequency) {
        query.frequency = campaign.targetFilters.frequency;
      }
      if (campaign.targetFilters.topics) {
        query.topics = campaign.targetFilters.topics;
      }
    }

    return this.subscriberModel.find(query).limit(1000); // Limit for safety
  }

  private personalizeContent(
    campaign: EmailCampaignDocument,
    subscriber: NewsletterSubscriberDocument
  ) {
    let content = campaign.htmlContent;

    // Replace template variables
    if (campaign.templateVariables) {
      Object.entries(campaign.templateVariables).forEach(([key, value]) => {
        content = content.replace(new RegExp(`{{${key}}}`, "g"), String(value));
      });
    }

    // Add personalization
    content = content.replace(/{{name}}/g, subscriber.name || "صديقي");
    content = content.replace(/{{email}}/g, subscriber.email);

    // Add unsubscribe link
    if (campaign.includeUnsubscribe) {
      const unsubscribeUrl = `${this.configService.get("FRONTEND_URL")}/newsletter/unsubscribe?email=${subscriber.email}`;
      content = content.replace(/{{unsubscribe_link}}/g, unsubscribeUrl);
    }

    return {
      subject: campaign.subject,
      html: content,
    };
  }

  private getFollowUpTemplate(days: number): string {
    return `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>متابعة من كليم</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; direction: rtl; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%); padding: 30px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 24px; }
          .content { padding: 30px; }
          .button { display: inline-block; background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .footer { background-color: #343a40; color: white; padding: 20px; text-align: center; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>كيف حالك؟ هل ما زلت مهتماً بكليم؟</h1>
          </div>
          <div class="content">
            <p>مرحباً {{name}}،</p>
            <p>لقد مر ${days} أيام منذ أن أبديت اهتمامك بكليم. نود التأكد من أنك ما زلت مهتماً بخدماتنا.</p>
            <p>كليم يقدم حلول ذكية لإدارة المتاجر الإلكترونية مع تكامل كامل مع المنصات العربية.</p>
            <a href="${this.configService.get("FRONTEND_URL")}" class="button">زيارة موقع كليم</a>
            <p>إذا كان لديك أي أسئلة، لا تتردد في التواصل معنا!</p>
          </div>
          <div class="footer">
            <p>كليم - مساعد متاجر ذكي بالعربية</p>
            <p><a href="{{unsubscribe_link}}" style="color: #adb5bd;">إلغاء الاشتراك</a></p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private getNewsletterTemplate(issueNumber: number, content: string): string {
    return `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>النشرة الإخبارية - العدد ${issueNumber}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; direction: rtl; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); padding: 30px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 24px; }
          .content { padding: 30px; }
          .footer { background-color: #343a40; color: white; padding: 20px; text-align: center; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>النشرة الإخبارية من كليم</h1>
            <p style="color: white; margin: 10px 0 0 0;">العدد ${issueNumber}</p>
          </div>
          <div class="content">
            ${content}
          </div>
          <div class="footer">
            <p>كليم - مساعد متاجر ذكي بالعربية</p>
            <p><a href="{{unsubscribe_link}}" style="color: #adb5bd;">إلغاء الاشتراك من النشرة</a></p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

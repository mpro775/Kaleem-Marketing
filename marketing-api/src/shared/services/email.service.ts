import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as sgMail from "@sendgrid/mail";
import { SupportTicketDocument } from "../../support/schemas/support-ticket.schema";

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly fromEmail: string;
  private readonly fromName: string;

  constructor(private configService: ConfigService) {
    // Set SendGrid API key
    const sendGridKey = this.configService.get<string>("SENDGRID_API_KEY");
    if (sendGridKey) {
      sgMail.setApiKey(sendGridKey);
    }

    // Set default from email
    this.fromEmail = this.configService.get<string>(
      "FROM_EMAIL",
      "noreply@kaleem-ai.com"
    );
    this.fromName = this.configService.get<string>(
      "FROM_NAME",
      "كليم - Kaleem"
    );

    this.logger.log(`Email service initialized with from: ${this.fromEmail}`);
  }

  async sendEmail(to: string, template: EmailTemplate): Promise<boolean> {
    try {
      const msg = {
        to,
        from: {
          email: this.fromEmail,
          name: this.fromName,
        },
        subject: template.subject,
        html: template.html,
        text: template.text || this.htmlToText(template.html),
      };

      if (!sgMail.getApiKey()) {
        this.logger.warn("SendGrid API key not configured, email not sent");
        return false;
      }

      await sgMail.send(msg);
      this.logger.log(`Email sent successfully to: ${to}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}:`, error);
      return false;
    }
  }

  async sendTicketConfirmation(
    ticket: SupportTicketDocument
  ): Promise<boolean> {
    const template = this.getTicketConfirmationTemplate(ticket);
    return this.sendEmail(ticket.email, template);
  }

  async sendNewTicketNotification(
    ticket: SupportTicketDocument
  ): Promise<boolean> {
    const template = this.getNewTicketNotificationTemplate(ticket);
    // Send to support team
    const supportEmail = this.configService.get<string>(
      "SUPPORT_EMAIL",
      "support@kaleem-ai.com"
    );
    return this.sendEmail(supportEmail, template);
  }

  async sendTicketUpdateNotification(
    ticket: SupportTicketDocument,
    updateType: "status" | "reply"
  ): Promise<boolean> {
    const template = this.getTicketUpdateTemplate(ticket, updateType);
    return this.sendEmail(ticket.email, template);
  }

  private getTicketConfirmationTemplate(
    ticket: SupportTicketDocument
  ): EmailTemplate {
    const subject = `تأكيد استلام طلبك رقم ${ticket.ticketNumber}`;

    const html = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; direction: rtl; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 24px; }
          .content { padding: 30px; }
          .ticket-info { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { background-color: #343a40; color: white; padding: 20px; text-align: center; font-size: 14px; }
          .button { display: inline-block; background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>شكراً لتواصلك معنا</h1>
          </div>

          <div class="content">
            <p>عزيزي العميل،</p>

            <p>لقد استلمنا طلبك بنجاح. إليك تفاصيل طلبك:</p>

            <div class="ticket-info">
              <h3>رقم الطلب: ${ticket.ticketNumber}</h3>
              <p><strong>الموضوع:</strong> ${ticket.subject}</p>
              <p><strong>نوع الطلب:</strong> ${this.getTopicName(ticket.topic)}</p>
              <p><strong>تاريخ الطلب:</strong> ${new Date(ticket.createdAt).toLocaleDateString("ar-SA")}</p>
              <p><strong>الحالة:</strong> ${this.getStatusName(ticket.status)}</p>
            </div>

            <p>سيقوم فريق الدعم لدينا بالرد عليك في أقرب وقت ممكن، عادةً خلال 4-8 ساعات خلال أيام العمل.</p>

            <p>يمكنك متابعة حالة طلبك من خلال الرابط التالي:</p>
            <a href="${this.configService.get("FRONTEND_URL", "https://kaleem-ai.com")}/support/ticket/${ticket.ticketNumber}" class="button">
              متابعة الطلب
            </a>

            <p>شكراً لثقتك بنا!</p>
          </div>

          <div class="footer">
            <p>كليم - مساعد متاجر ذكي بالعربية</p>
            <p>support@kaleem-ai.com | +966 50 123 4567</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return { subject, html };
  }

  private getNewTicketNotificationTemplate(
    ticket: SupportTicketDocument
  ): EmailTemplate {
    const subject = `طلب دعم جديد: ${ticket.ticketNumber}`;

    const html = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>${subject}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; direction: rtl; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%); padding: 30px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 24px; }
          .content { padding: 30px; }
          .ticket-info { background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-right: 4px solid #ffc107; }
          .footer { background-color: #343a40; color: white; padding: 20px; text-align: center; font-size: 14px; }
          .priority-high { border-left-color: #dc3545; }
          .priority-medium { border-left-color: #ffc107; }
          .priority-low { border-left-color: #28a745; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>طلب دعم جديد يتطلب المتابعة</h1>
          </div>

          <div class="content">
            <p>عزيزي فريق الدعم،</p>

            <p>لقد تم استلام طلب دعم جديد يتطلب متابعتكم:</p>

            <div class="ticket-info priority-${ticket.priority === 1 ? "high" : ticket.priority === 2 ? "medium" : "low"}">
              <h3>رقم الطلب: ${ticket.ticketNumber}</h3>
              <p><strong>الموضوع:</strong> ${ticket.subject}</p>
              <p><strong>نوع الطلب:</strong> ${this.getTopicName(ticket.topic)}</p>
              <p><strong>الأولوية:</strong> ${this.getPriorityName(ticket.priority)}</p>
              <p><strong>اسم العميل:</strong> ${ticket.name}</p>
              <p><strong>البريد الإلكتروني:</strong> ${ticket.email}</p>
              <p><strong>تاريخ الطلب:</strong> ${new Date(ticket.createdAt).toLocaleDateString("ar-SA")}</p>
              <p><strong>الحالة:</strong> ${this.getStatusName(ticket.status)}</p>
            </div>

            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h4>رسالة العميل:</h4>
              <p style="white-space: pre-wrap;">${ticket.message}</p>
            </div>

            <p>يرجى مراجعة الطلب والرد عليه في أقرب وقت ممكن.</p>

            <a href="${this.configService.get("ADMIN_URL", "https://admin.kaleem-ai.com")}/tickets/${ticket.ticketNumber}" style="background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 10px 0;">
              مراجعة الطلب
            </a>
          </div>

          <div class="footer">
            <p>نظام إدارة الدعم - كليم</p>
            <p>تم إرسال هذا البريد تلقائياً</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return { subject, html };
  }

  private getTicketUpdateTemplate(
    ticket: SupportTicketDocument,
    updateType: "status" | "reply"
  ): EmailTemplate {
    const subject = `تحديث على طلبك رقم ${ticket.ticketNumber}`;

    const html = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>${subject}</title>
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
            <h1>تحديث على طلبك</h1>
          </div>

          <div class="content">
            <p>عزيزي العميل،</p>

            <p>لقد تم تحديث طلبك رقم <strong>${ticket.ticketNumber}</strong>:</p>

            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>الموضوع:</strong> ${ticket.subject}</p>
              <p><strong>الحالة الحالية:</strong> ${this.getStatusName(ticket.status)}</p>
              <p><strong>تاريخ آخر تحديث:</strong> ${new Date(ticket.updatedAt).toLocaleDateString("ar-SA")}</p>
            </div>

            <p>يمكنك متابعة تفاصيل طلبك من خلال الرابط التالي:</p>

            <a href="${this.configService.get("FRONTEND_URL", "https://kaleem-ai.com")}/support/ticket/${ticket.ticketNumber}" style="background-color: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 10px 0;">
              عرض الطلب
            </a>
          </div>

          <div class="footer">
            <p>كليم - مساعد متاجر ذكي بالعربية</p>
            <p>support@kaleem-ai.com</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return { subject, html };
  }

  private getTopicName(topic: string): string {
    const topics: Record<string, string> = {
      sales: "مبيعات",
      support: "دعم فني",
      billing: "فواتير",
      partnership: "شراكات",
    };
    return topics[topic] || topic;
  }

  private getStatusName(status: string): string {
    const statuses: Record<string, string> = {
      open: "مفتوح",
      in_progress: "قيد المعالجة",
      waiting_for_response: "في انتظار الرد",
      resolved: "محلول",
      closed: "مغلق",
    };
    return statuses[status] || status;
  }

  private getPriorityName(priority: number): string {
    const priorities: Record<number, string> = {
      1: "عالية",
      2: "متوسطة",
      3: "منخفضة",
    };
    return priorities[priority] || "متوسطة";
  }

  private htmlToText(html: string): string {
    // Simple HTML to text conversion
    return html
      .replace(/<[^>]*>/g, "") // Remove HTML tags
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .trim();
  }
}

import { Injectable, BadRequestException, Logger } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import {
  SupportTicket,
  SupportTicketDocument,
} from "./schemas/support-ticket.schema";
import { CreateSupportTicketDto } from "./dto/create-support-ticket.dto";
import { EmailService } from "../shared/services/email.service";

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);

  constructor(
    @InjectModel(SupportTicket.name)
    private supportTicketModel: Model<SupportTicketDocument>,
    private emailService: EmailService
  ) {}

  async createTicket(
    dto: CreateSupportTicketDto,
    metadata: {
      ip?: string;
      userAgent?: string;
      attachments?: string[];
    }
  ): Promise<{ id: string; ticketNumber: string; status: string }> {
    try {
      // Honeypot check
      if (dto.company && dto.company.trim().length > 0) {
        throw new BadRequestException("تم رفض الطلب");
      }

      // Check for duplicate tickets from same email in last 24 hours
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const existingTicket = await this.supportTicketModel
        .findOne({
          email: dto.email.toLowerCase(),
          createdAt: { $gte: oneDayAgo },
          topic: dto.topic,
        })
        .lean();

      if (existingTicket) {
        throw new BadRequestException(
          "لديك طلب مشابه مفتوح بالفعل. سنتواصل معك قريباً"
        );
      }

      // Create ticket number
      const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

      // Create the ticket
      const ticket = await this.supportTicketModel.create({
        ...dto,
        email: dto.email.toLowerCase(),
        ticketNumber,
        ip: metadata.ip,
        userAgent: metadata.userAgent,
        attachments: metadata.attachments || [],
        status: "open",
        priority: this.getPriorityFromTopic(dto.topic),
        conversation: [
          {
            message: dto.message,
            timestamp: new Date(),
            isFromUser: true,
          },
        ],
      });

      this.logger.log(
        `تم إنشاء تذكرة جديدة: ${ticketNumber} للبريد: ${dto.email}`
      );

      // Send email notifications
      await this.sendEmailNotifications(ticket);

      return {
        id: String(ticket._id),
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
      };
    } catch (error) {
      this.logger.error("خطأ في إنشاء التذكرة:", error);
      throw error;
    }
  }

  async getTicketByNumber(
    ticketNumber: string
  ): Promise<SupportTicketDocument | null> {
    return this.supportTicketModel.findOne({ ticketNumber }).exec();
  }

  async getTicketsByEmail(email: string): Promise<SupportTicketDocument[]> {
    return this.supportTicketModel
      .find({ email: email.toLowerCase() })
      .sort({ createdAt: -1 })
      .exec();
  }

  async searchTickets(query: string): Promise<SupportTicketDocument[]> {
    return this.supportTicketModel
      .find({
        $text: { $search: query },
      })
      .select({ score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" } })
      .limit(20)
      .exec();
  }

  async updateTicketStatus(
    ticketNumber: string,
    status: SupportTicket["status"],
    assignedTo?: string
  ): Promise<SupportTicketDocument | null> {
    const updateData: any = { status };

    if (status === "resolved") {
      updateData.resolvedAt = new Date();
    } else if (status === "closed") {
      updateData.closedAt = new Date();
    }

    if (assignedTo) {
      updateData.assignedTo = assignedTo;
    }

    if (status !== "open") {
      updateData.lastResponseAt = new Date();
    }

    return this.supportTicketModel
      .findOneAndUpdate({ ticketNumber }, updateData, { new: true })
      .exec();
  }

  async addConversationMessage(
    ticketNumber: string,
    message: string,
    isFromUser: boolean
  ): Promise<SupportTicketDocument | null> {
    const ticket = await this.supportTicketModel.findOne({ ticketNumber });

    if (!ticket) {
      throw new BadRequestException("التذكرة غير موجودة");
    }

    ticket.conversation = ticket.conversation || [];
    ticket.conversation.push({
      message,
      timestamp: new Date(),
      isFromUser,
    });

    ticket.lastResponseAt = new Date();

    if (!isFromUser && ticket.status === "waiting_for_response") {
      ticket.status = "in_progress";
    } else if (isFromUser && ticket.status === "in_progress") {
      ticket.status = "waiting_for_response";
    }

    return ticket.save();
  }

  private getPriorityFromTopic(topic: string): number {
    switch (topic) {
      case "support":
        return 1; // High priority
      case "billing":
        return 1; // High priority
      case "sales":
        return 2; // Medium priority
      case "partnership":
        return 3; // Low priority
      default:
        return 2;
    }
  }

  private async sendEmailNotifications(
    ticket: SupportTicketDocument
  ): Promise<void> {
    try {
      this.logger.log(
        `سيتم إرسال إشعارات البريد للتذكرة: ${ticket.ticketNumber}`
      );

      // Send confirmation email to user
      const confirmationSent =
        await this.emailService.sendTicketConfirmation(ticket);
      if (confirmationSent) {
        this.logger.log(`تم إرسال تأكيد الطلب للعميل: ${ticket.email}`);
      }

      // Send notification email to support team
      const notificationSent =
        await this.emailService.sendNewTicketNotification(ticket);
      if (notificationSent) {
        this.logger.log(`تم إرسال إشعار الطلب الجديد لفريق الدعم`);
      }
    } catch (error) {
      this.logger.error("خطأ في إرسال إشعارات البريد:", error);
      // Don't throw error - ticket is already created, email failure shouldn't block it
    }
  }

  // Analytics methods
  async getTicketsStats() {
    const stats = await this.supportTicketModel.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: {
            $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] },
          },
          in_progress: {
            $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] },
          },
          resolved: {
            $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] },
          },
          closed: {
            $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] },
          },
          avgResolutionTime: {
            $avg: {
              $cond: [
                { $ne: ["$resolvedAt", null] },
                { $subtract: ["$resolvedAt", "$createdAt"] },
                null,
              ],
            },
          },
        },
      },
    ]);

    return (
      stats[0] || {
        total: 0,
        open: 0,
        in_progress: 0,
        resolved: 0,
        closed: 0,
        avgResolutionTime: 0,
      }
    );
  }

  async getTicketsByTopic() {
    return this.supportTicketModel.aggregate([
      {
        $group: {
          _id: "$topic",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);
  }
}

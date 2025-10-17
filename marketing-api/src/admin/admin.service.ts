import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import {
  SupportTicket,
  SupportTicketDocument,
} from "../support/schemas/support-ticket.schema";
import {
  WaitlistLead,
  WaitlistLeadDocument,
} from "../waitlist/schemas/waitlist-lead.schema";
import {
  NewsletterSubscriber,
  NewsletterSubscriberDocument,
} from "../newsletter/schemas/newsletter-subscriber.schema";
import { AdminLoginDto } from "./dto/admin-auth.dto";

@Injectable()
export class AdminService {
  constructor(
    private configService: ConfigService,
    private jwtService: JwtService,
    @InjectModel(SupportTicket.name)
    private supportTicketModel: Model<SupportTicketDocument>,
    @InjectModel(WaitlistLead.name)
    private waitlistLeadModel: Model<WaitlistLeadDocument>,
    @InjectModel(NewsletterSubscriber.name)
    private newsletterSubscriberModel: Model<NewsletterSubscriberDocument>
  ) {}

  async login(loginDto: AdminLoginDto): Promise<any> {
    const adminPassword = this.configService.get<string>("ADMIN_PASSWORD");

    if (!adminPassword) {
      throw new UnauthorizedException("نظام الأدمن غير مُعد");
    }

    if (loginDto.password !== adminPassword) {
      throw new UnauthorizedException("كلمة المرور غير صحيحة");
    }

    // Generate JWT token
    const payload = {
      sub: "admin",
      role: "admin",
      iat: Math.floor(Date.now() / 1000),
    };

    const token = this.jwtService.sign(payload, {
      secret:
        this.configService.get<string>("JWT_SECRET") || "admin-secret-key",
      expiresIn: "24h", // Token expires in 24 hours
    });

    return {
      success: true,
      token,
      message: "تم تسجيل الدخول بنجاح",
      user: {
        id: "admin",
        role: "admin",
      },
    };
  }

  async validateToken(token: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(token, {
        secret:
          this.configService.get<string>("JWT_SECRET") || "admin-secret-key",
      });

      return {
        success: true,
        user: payload,
      };
    } catch (error) {
      throw new UnauthorizedException("رمز الدخول غير صالح");
    }
  }

  // Support tickets management
  async getAllTickets(page = 1, limit = 20, status?: string): Promise<any> {
    const query: any = {};

    if (status && status !== "all") {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [tickets, total] = await Promise.all([
      this.supportTicketModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.supportTicketModel.countDocuments(query),
    ]);

    return {
      tickets,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalTickets: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getTicketById(ticketId: string): Promise<SupportTicketDocument | null> {
    return this.supportTicketModel.findById(ticketId).lean();
  }

  async updateTicketStatus(
    ticketId: string,
    status: string,
    assignedTo?: string
  ): Promise<any> {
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

    const ticket = await this.supportTicketModel
      .findByIdAndUpdate(ticketId, updateData, { new: true })
      .lean();

    if (!ticket) {
      throw new Error("التذكرة غير موجودة");
    }

    return ticket;
  }

  async addTicketMessage(
    ticketId: string,
    message: string,
    isFromUser = false
  ): Promise<any> {
    const ticket = await this.supportTicketModel.findById(ticketId);

    if (!ticket) {
      throw new Error("التذكرة غير موجودة");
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

    await ticket.save();

    return ticket;
  }

  // Waitlist management
  async getAllWaitlistLeads(
    page = 1,
    limit = 20,
    platform?: string
  ): Promise<any> {
    const query: any = {};

    if (platform && platform !== "all") {
      query.platform = platform;
    }

    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      this.waitlistLeadModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.waitlistLeadModel.countDocuments(query),
    ]);

    return {
      leads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalLeads: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getWaitlistStats(): Promise<any> {
    const stats = await this.waitlistLeadModel.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          hasStore: {
            $sum: { $cond: [{ $eq: ["$hasStore", "yes"] }, 1, 0] },
          },
          interestedInAssistant: {
            $sum: { $cond: [{ $in: ["assistant", "$interest"] }, 1, 0] },
          },
          interestedInMiniStore: {
            $sum: { $cond: [{ $in: ["mini-store", "$interest"] }, 1, 0] },
          },
          interestedInBoth: {
            $sum: { $cond: [{ $eq: ["$interest", "both"] }, 1, 0] },
          },
        },
      },
    ]);

    const platformStats = await this.waitlistLeadModel.aggregate([
      {
        $group: {
          _id: "$platform",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    return {
      total: stats[0]?.total || 0,
      hasStore: stats[0]?.hasStore || 0,
      interestedInAssistant: stats[0]?.interestedInAssistant || 0,
      interestedInMiniStore: stats[0]?.interestedInMiniStore || 0,
      interestedInBoth: stats[0]?.interestedInBoth || 0,
      platformBreakdown: platformStats,
    };
  }

  // Newsletter management
  async getAllNewsletterSubscribers(
    page = 1,
    limit = 20,
    status?: string
  ): Promise<any> {
    const query: any = {};

    if (status && status !== "all") {
      if (status === "verified") {
        query.verified = true;
      } else if (status === "unverified") {
        query.verified = false;
      } else if (status === "subscribed") {
        query.subscribed = true;
      } else if (status === "unsubscribed") {
        query.subscribed = false;
      }
    }

    const skip = (page - 1) * limit;

    const [subscribers, total] = await Promise.all([
      this.newsletterSubscriberModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.newsletterSubscriberModel.countDocuments(query),
    ]);

    return {
      subscribers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalSubscribers: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getNewsletterStats(): Promise<any> {
    const stats = await this.newsletterSubscriberModel.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          subscribed: {
            $sum: { $cond: ["$subscribed", 1, 0] },
          },
          verified: {
            $sum: { $cond: ["$verified", 1, 0] },
          },
          unsubscribed: {
            $sum: { $cond: ["$unsubscribedAt", 1, 0] },
          },
        },
      },
    ]);

    const frequencyStats = await this.newsletterSubscriberModel.aggregate([
      {
        $group: {
          _id: "$frequency",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    return {
      total: stats[0]?.total || 0,
      subscribed: stats[0]?.subscribed || 0,
      verified: stats[0]?.verified || 0,
      unsubscribed: stats[0]?.unsubscribed || 0,
      frequencyBreakdown: frequencyStats,
    };
  }

  // Dashboard overview
  async getDashboardOverview(): Promise<any> {
    const [supportStats, waitlistStats, newsletterStats] = await Promise.all([
      this.getSupportStats(),
      this.getWaitlistStats(),
      this.getNewsletterStats(),
    ]);

    // Recent tickets
    const recentTickets = await this.supportTicketModel
      .find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select("ticketNumber subject status createdAt email")
      .lean();

    // Recent waitlist leads
    const recentLeads = await this.waitlistLeadModel
      .find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select("email name platform interest createdAt")
      .lean();

    // Recent newsletter subscribers
    const recentSubscribers = await this.newsletterSubscriberModel
      .find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select("email name frequency topics subscribed verified")
      .lean();

    return {
      overview: {
        support: supportStats,
        waitlist: waitlistStats,
        newsletter: newsletterStats,
      },
      recent: {
        tickets: recentTickets,
        leads: recentLeads,
        subscribers: recentSubscribers,
      },
    };
  }

  private async getSupportStats(): Promise<any> {
    const stats = await this.supportTicketModel.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: { $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] } },
          inProgress: {
            $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] },
          },
          resolved: {
            $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] },
          },
          closed: { $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] } },
        },
      },
    ]);

    return (
      stats[0] || {
        total: 0,
        open: 0,
        inProgress: 0,
        resolved: 0,
        closed: 0,
      }
    );
  }
}

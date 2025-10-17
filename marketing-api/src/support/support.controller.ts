import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Get,
  Query,
  Param,
  Patch,
  UseGuards,
} from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { Request } from "express";
import { CreateSupportTicketDto } from "./dto/create-support-ticket.dto";
import { SupportService } from "./support.service";

@Controller("api/public/support")
@UseGuards(ThrottlerGuard)
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post("contact")
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 requests per minute per IP
  @HttpCode(HttpStatus.CREATED)
  async createTicket(
    @Body() dto: CreateSupportTicketDto,
    @Req() req: Request,
    @Headers("cf-turnstile-token") captchaToken?: string
  ): Promise<{
    success: true;
    id: string;
    ticketNumber: string;
    status: string;
    message: string;
  }> {
    // Extract IP address
    const ip =
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
      req.socket.remoteAddress ||
      undefined;

    // Get user agent
    const userAgent = req.headers["user-agent"];

    // Extract metadata
    const metadata: {
      ip?: string;
      userAgent?: string;
      captchaToken?: string;
      attachments?: string[];
    } = {
      ip,
      userAgent,
      captchaToken,
    };

    // TODO: Handle file attachments if needed
    // For now, we'll support file uploads in a future update

    try {
      const result = await this.supportService.createTicket(dto, metadata);

      return {
        success: true,
        id: result.id,
        ticketNumber: result.ticketNumber,
        status: result.status,
        message: "تم استلام طلبك بنجاح. سنتواصل معك قريباً",
      };
    } catch (error) {
      throw error; // Global error handler will catch and format this
    }
  }

  // Additional endpoints for future admin panel or customer portal

  @Get("tickets/by-email")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async getTicketsByEmail(
    @Query("email") email: string,
    @Query("ticketNumber") ticketNumber?: string
  ): Promise<any> {
    // This endpoint can be used for a customer portal to check ticket status
    // In production, you might want to add authentication
    if (ticketNumber) {
      const ticket = await this.supportService.getTicketByNumber(ticketNumber);
      return {
        success: true,
        ticket: ticket
          ? {
              ticketNumber: ticket.ticketNumber,
              status: ticket.status,
              createdAt: ticket.createdAt,
              resolvedAt: ticket.resolvedAt,
              closedAt: ticket.closedAt,
            }
          : null,
      };
    }

    const tickets = await this.supportService.getTicketsByEmail(email);
    return {
      success: true,
      tickets: tickets.map((ticket) => ({
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
        subject: ticket.subject,
        createdAt: ticket.createdAt,
        resolvedAt: ticket.resolvedAt,
        closedAt: ticket.closedAt,
      })),
    };
  }

  @Get("search")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async searchTickets(@Query("q") query: string): Promise<any> {
    // Admin-only endpoint for searching tickets
    // In production, add proper authentication
    if (!query || query.length < 3) {
      return {
        success: false,
        message: "يجب أن يكون النص المبحوث عنه 3 أحرف على الأقل",
      };
    }

    const tickets = await this.supportService.searchTickets(query);
    return {
      success: true,
      tickets: tickets.map((ticket) => ({
        id: ticket._id,
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
        email: ticket.email,
        subject: ticket.subject,
        createdAt: ticket.createdAt,
      })),
    };
  }

  @Patch("tickets/:ticketNumber/status")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async updateTicketStatus(
    @Param("ticketNumber") ticketNumber: string,
    @Body() body: { status: string; assignedTo?: string }
  ): Promise<any> {
    // Admin-only endpoint for updating ticket status
    // In production, add proper authentication and authorization
    const validStatuses = [
      "open",
      "in_progress",
      "waiting_for_response",
      "resolved",
      "closed",
    ];

    if (!validStatuses.includes(body.status)) {
      return {
        success: false,
        message: "حالة غير صالحة",
      };
    }

    const ticket = await this.supportService.updateTicketStatus(
      ticketNumber,
      body.status as any,
      body.assignedTo
    );

    if (!ticket) {
      return {
        success: false,
        message: "التذكرة غير موجودة",
      };
    }

    return {
      success: true,
      ticket: {
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
        updatedAt: ticket.updatedAt,
      },
    };
  }

  @Post("tickets/:ticketNumber/messages")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async addMessage(
    @Param("ticketNumber") ticketNumber: string,
    @Body() body: { message: string; isFromUser?: boolean }
  ): Promise<any> {
    // Endpoint for adding conversation messages
    // In production, add proper authentication
    if (!body.message || body.message.trim().length === 0) {
      return {
        success: false,
        message: "الرسالة مطلوبة",
      };
    }

    const ticket = await this.supportService.addConversationMessage(
      ticketNumber,
      body.message,
      body.isFromUser !== false // Default to true for user messages
    );

    if (!ticket) {
      return {
        success: false,
        message: "التذكرة غير موجودة",
      };
    }

    return {
      success: true,
      message: "تم إضافة الرسالة بنجاح",
      conversationLength: ticket.conversation?.length || 0,
    };
  }

  @Get("stats")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async getStats(): Promise<any> {
    // Admin-only endpoint for getting support statistics
    // In production, add proper authentication
    const stats = await this.supportService.getTicketsStats();
    const topicStats = await this.supportService.getTicketsByTopic();

    return {
      success: true,
      stats,
      topicBreakdown: topicStats,
    };
  }
}

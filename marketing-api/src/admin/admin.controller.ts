import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Query,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { JwtAuthGuard } from "../shared/guards/jwt-auth.guard";
import { AdminService } from "./admin.service";
import { AdminLoginDto } from "./dto/admin-auth.dto";

@Controller("api/admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Authentication
  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: AdminLoginDto) {
    return this.adminService.login(loginDto);
  }

  @Post("validate")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async validateToken(@Request() req) {
    return this.adminService.validateToken(
      req.headers.authorization?.split(" ")[1]
    );
  }

  // Dashboard overview
  @Get("dashboard")
  @UseGuards(JwtAuthGuard)
  async getDashboardOverview() {
    return this.adminService.getDashboardOverview();
  }

  // Support tickets management
  @Get("tickets")
  @UseGuards(JwtAuthGuard)
  async getAllTickets(
    @Query("page") page = 1,
    @Query("limit") limit = 20,
    @Query("status") status?: string
  ) {
    return this.adminService.getAllTickets(Number(page), Number(limit), status);
  }

  @Get("tickets/:id")
  @UseGuards(JwtAuthGuard)
  async getTicketById(@Param("id") ticketId: string) {
    return this.adminService.getTicketById(ticketId);
  }

  @Put("tickets/:id/status")
  @UseGuards(JwtAuthGuard)
  async updateTicketStatus(
    @Param("id") ticketId: string,
    @Body() body: { status: string; assignedTo?: string }
  ) {
    return this.adminService.updateTicketStatus(
      ticketId,
      body.status,
      body.assignedTo
    );
  }

  @Post("tickets/:id/messages")
  @UseGuards(JwtAuthGuard)
  async addTicketMessage(
    @Param("id") ticketId: string,
    @Body() body: { message: string; isFromUser?: boolean }
  ) {
    return this.adminService.addTicketMessage(
      ticketId,
      body.message,
      body.isFromUser
    );
  }

  // Waitlist management
  @Get("waitlist")
  @UseGuards(JwtAuthGuard)
  async getAllWaitlistLeads(
    @Query("page") page = 1,
    @Query("limit") limit = 20,
    @Query("platform") platform?: string
  ) {
    return this.adminService.getAllWaitlistLeads(
      Number(page),
      Number(limit),
      platform
    );
  }

  @Get("waitlist/stats")
  @UseGuards(JwtAuthGuard)
  async getWaitlistStats() {
    return this.adminService.getWaitlistStats();
  }

  // Newsletter management
  @Get("newsletter")
  @UseGuards(JwtAuthGuard)
  async getAllNewsletterSubscribers(
    @Query("page") page = 1,
    @Query("limit") limit = 20,
    @Query("status") status?: string
  ) {
    return this.adminService.getAllNewsletterSubscribers(
      Number(page),
      Number(limit),
      status
    );
  }

  @Get("newsletter/stats")
  @UseGuards(JwtAuthGuard)
  async getNewsletterStats() {
    return this.adminService.getNewsletterStats();
  }

  // Campaign management (for newsletter campaigns)
  @Post("campaigns/follow-up")
  @UseGuards(JwtAuthGuard)
  async createFollowUpCampaign(
    @Body() body: { days: number; templateName?: string }
  ) {
    const campaignId = await this.adminService.createFollowUpCampaign(
      body.days,
      body.templateName
    );
    return {
      success: true,
      campaignId,
      message: `تم إنشاء حملة المتابعة لليوم ${body.days}`,
    };
  }

  @Post("campaigns/newsletter")
  @UseGuards(JwtAuthGuard)
  async createNewsletter(
    @Body() body: { issueNumber: number; content: string }
  ) {
    const campaignId = await this.adminService.createNewsletter(
      body.issueNumber,
      body.content
    );
    return {
      success: true,
      campaignId,
      message: `تم إنشاء النشرة الإخبارية العدد ${body.issueNumber}`,
    };
  }

  @Get("campaigns/:campaignId/stats")
  @UseGuards(JwtAuthGuard)
  async getCampaignStats(@Param("campaignId") campaignId: string) {
    return this.adminService.getCampaignStats(campaignId);
  }
}

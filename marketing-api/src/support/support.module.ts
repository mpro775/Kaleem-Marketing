import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { SupportController } from "./support.controller";
import { SupportService } from "./support.service";
import {
  SupportTicket,
  SupportTicketSchema,
} from "./schemas/support-ticket.schema";
import { EmailService } from "../shared/services/email.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SupportTicket.name, schema: SupportTicketSchema },
    ]),
  ],
  controllers: [SupportController],
  providers: [SupportService, EmailService],
  exports: [SupportService], // Export service for use in other modules if needed
})
export class SupportModule {}

import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { NewsletterController } from "./newsletter.controller";
import { NewsletterService } from "./newsletter.service";
import {
  NewsletterSubscriber,
  NewsletterSubscriberSchema,
} from "./schemas/newsletter-subscriber.schema";
import {
  EmailCampaign,
  EmailCampaignSchema,
} from "./schemas/email-campaign.schema";
import { EmailService } from "../shared/services/email.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: NewsletterSubscriber.name, schema: NewsletterSubscriberSchema },
      { name: EmailCampaign.name, schema: EmailCampaignSchema },
    ]),
  ],
  controllers: [NewsletterController],
  providers: [NewsletterService, EmailService],
  exports: [NewsletterService], // Export service for use in other modules if needed
})
export class NewsletterModule {}

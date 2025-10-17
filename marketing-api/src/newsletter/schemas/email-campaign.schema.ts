import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export enum CampaignStatus {
  DRAFT = "draft",
  SCHEDULED = "scheduled",
  SENDING = "sending",
  SENT = "sent",
  CANCELLED = "cancelled",
  PAUSED = "paused",
}

export enum CampaignType {
  NEWSLETTER = "newsletter",
  FOLLOW_UP = "follow_up",
  PROMOTIONAL = "promotional",
  ANNOUNCEMENT = "announcement",
  WELCOME = "welcome",
}

export type EmailCampaignDocument = EmailCampaign & Document;

@Schema({
  timestamps: { createdAt: true, updatedAt: true },
  collection: "email_campaigns",
})
export class EmailCampaign {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, trim: true })
  subject!: string;

  @Prop({ required: true, enum: CampaignType })
  type!: CampaignType;

  @Prop({ required: true, enum: CampaignStatus, default: CampaignStatus.DRAFT })
  status!: CampaignStatus;

  @Prop({ type: Date })
  scheduledAt?: Date;

  @Prop({ type: Date })
  sentAt?: Date;

  @Prop({ type: Date })
  completedAt?: Date;

  // Target audience
  @Prop({ type: [{ type: String }], default: [] })
  targetEmails?: string[];

  @Prop({ type: Object, default: {} })
  targetFilters?: {
    frequency?: string;
    topics?: string;
    subscribed?: boolean;
    verified?: boolean;
    hasStore?: boolean;
    platform?: string;
  };

  // Content
  @Prop({ required: true })
  htmlContent!: string;

  @Prop()
  textContent?: string;

  @Prop({ type: Object, default: {} })
  templateVariables?: Record<string, any>;

  // Tracking
  @Prop({ default: 0 })
  totalRecipients!: number;

  @Prop({ default: 0 })
  sentCount!: number;

  @Prop({ default: 0 })
  deliveredCount!: number;

  @Prop({ default: 0 })
  openedCount!: number;

  @Prop({ default: 0 })
  clickedCount!: number;

  @Prop({ default: 0 })
  bouncedCount!: number;

  @Prop({ default: 0 })
  unsubscribedCount!: number;

  @Prop({ default: 0 })
  complainedCount!: number;

  // Sender info
  @Prop({ required: true })
  fromEmail!: string;

  @Prop({ required: true })
  fromName!: string;

  @Prop()
  replyTo?: string;

  // Settings
  @Prop({ default: false })
  trackOpens!: boolean;

  @Prop({ default: false })
  trackClicks!: boolean;

  @Prop({ default: false })
  trackBounces!: boolean;

  @Prop({ default: true })
  includeUnsubscribe!: boolean;

  // Created by
  @Prop({ required: true })
  createdBy!: string; // User ID or system

  // A/B testing
  @Prop({ default: false })
  isABTest!: boolean;

  @Prop({ type: Object })
  abTestConfig?: {
    variantA: {
      subject: string;
      htmlContent: string;
      percentage: number;
    };
    variantB: {
      subject: string;
      htmlContent: string;
      percentage: number;
    };
  };

  // Analytics
  @Prop({ default: 0 })
  uniqueOpens!: number;

  @Prop({ default: 0 })
  uniqueClicks!: number;

  @Prop({
    type: [{ email: String, timestamp: Date, event: String }],
    default: [],
  })
  events?: Array<{
    email: string;
    timestamp: Date;
    event:
      | "sent"
      | "delivered"
      | "opened"
      | "clicked"
      | "bounced"
      | "unsubscribed"
      | "complained";
  }>;
}

export const EmailCampaignSchema = SchemaFactory.createForClass(EmailCampaign);

// Indexes for better performance
EmailCampaignSchema.index({ status: 1, scheduledAt: 1 });
EmailCampaignSchema.index({ type: 1, createdAt: -1 });
EmailCampaignSchema.index({ createdBy: 1 });

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
import {
  NewsletterFrequency,
  NewsletterTopic,
} from "../dto/create-newsletter.dto";

export type NewsletterSubscriberDocument = NewsletterSubscriber & Document;

@Schema({
  timestamps: { createdAt: true, updatedAt: true },
  collection: "newsletter_subscribers",
})
export class NewsletterSubscriber {
  @Prop({
    required: true,
    lowercase: true,
    trim: true,
    index: true,
    unique: true,
  })
  email!: string;

  @Prop({ trim: true })
  name?: string;

  @Prop({ required: true, enum: NewsletterFrequency })
  frequency!: NewsletterFrequency;

  @Prop({ required: true, enum: NewsletterTopic })
  topics!: NewsletterTopic;

  @Prop({ default: true })
  subscribed!: boolean;

  @Prop({ default: false })
  verified!: boolean; // Email verification status

  @Prop()
  verificationToken?: string;

  @Prop({ type: Date })
  lastEmailSent?: Date;

  @Prop({ type: Date })
  unsubscribedAt?: Date;

  @Prop({ default: 0 })
  emailsSent!: number;

  @Prop({ default: 0 })
  emailsOpened!: number;

  @Prop({ default: 0 })
  emailsClicked!: number;

  // UTM tracking for marketing attribution
  @Prop({ index: true })
  utm_source?: string;

  @Prop({ index: true })
  utm_medium?: string;

  @Prop({ index: true })
  utm_campaign?: string;

  @Prop()
  pageUrl?: string;

  @Prop()
  referrer?: string;

  // Technical tracking
  @Prop()
  ip?: string;

  @Prop()
  userAgent?: string;

  // Custom fields for segmentation
  @Prop({ type: Map, of: String })
  customFields?: Map<string, string>;
}

export const NewsletterSubscriberSchema =
  SchemaFactory.createForClass(NewsletterSubscriber);

// Indexes for better performance
NewsletterSubscriberSchema.index({ email: 1 });
NewsletterSubscriberSchema.index({ subscribed: 1, verified: 1 });
NewsletterSubscriberSchema.index({ frequency: 1, topics: 1 });
NewsletterSubscriberSchema.index({ lastEmailSent: 1 });
NewsletterSubscriberSchema.index({ unsubscribedAt: 1 });

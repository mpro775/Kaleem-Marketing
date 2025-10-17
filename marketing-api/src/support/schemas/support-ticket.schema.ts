import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
import { ContactTopic } from "../dto/create-support-ticket.dto";

export type SupportTicketDocument = SupportTicket &
  Document & {
    createdAt: Date;
    updatedAt: Date;
  };

@Schema({
  timestamps: { createdAt: true, updatedAt: true },
  collection: "support_tickets",
})
export class SupportTicket {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, lowercase: true, trim: true, index: true })
  email!: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ required: true, enum: ContactTopic })
  topic!: ContactTopic;

  @Prop({ required: true, trim: true })
  subject!: string;

  @Prop({ required: true, text: true }) // Enable text search
  message!: string;

  @Prop({ trim: true })
  company?: string;

  @Prop({ trim: true })
  website?: string;

  // UTM tracking for marketing attribution
  @Prop({ index: true })
  utm_source?: string;

  @Prop({ index: true })
  utm_medium?: string;

  @Prop({ index: true })
  utm_campaign?: string;

  @Prop({ index: true })
  utm_term?: string;

  @Prop({ index: true })
  utm_content?: string;

  @Prop()
  pageUrl?: string;

  @Prop()
  referrer?: string;

  // Technical tracking
  @Prop()
  ip?: string;

  @Prop()
  userAgent?: string;

  // File attachments (array of file URLs or file IDs)
  @Prop({ type: [{ type: String }], default: [] })
  attachments?: string[];

  // Ticket management
  @Prop({
    required: true,
    unique: true,
    default: function () {
      return `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    },
  })
  ticketNumber!: string;

  @Prop({
    required: true,
    enum: ["open", "in_progress", "waiting_for_response", "resolved", "closed"],
    default: "open",
  })
  status!:
    | "open"
    | "in_progress"
    | "waiting_for_response"
    | "resolved"
    | "closed";

  @Prop({ default: 1 }) // Priority: 1=high, 2=medium, 3=low
  priority!: number;

  @Prop({
    type: [{ message: String, timestamp: Date, isFromUser: Boolean }],
    default: [],
  })
  conversation?: Array<{
    message: string;
    timestamp: Date;
    isFromUser: boolean;
  }>;

  @Prop({ type: Date })
  lastResponseAt?: Date;

  @Prop({ type: Date })
  resolvedAt?: Date;

  @Prop({ type: Date })
  closedAt?: Date;

  // Assignment
  @Prop({ index: true })
  assignedTo?: string; // User ID of assigned support agent

  @Prop({ type: Object, default: {} }) // Custom fields for extensibility
  metadata?: Record<string, string>;
}

export const SupportTicketSchema = SchemaFactory.createForClass(SupportTicket);

// Indexes for better performance
SupportTicketSchema.index({ email: 1, createdAt: -1 });
SupportTicketSchema.index({ status: 1, priority: 1, createdAt: -1 });
SupportTicketSchema.index({ topic: 1, status: 1 });
SupportTicketSchema.index({ ticketNumber: 1 }); // Unique constraint
SupportTicketSchema.index({ "conversation.timestamp": -1 }); // For conversation sorting

// Pre-save middleware to generate ticket number if not exists
SupportTicketSchema.pre("save", function (next) {
  if (!this.ticketNumber) {
    this.ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
  }
  next();
});

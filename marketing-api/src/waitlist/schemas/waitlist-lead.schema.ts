import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class WaitlistLead {
  @Prop({ required: true, lowercase: true, trim: true, index: true })
  email!: string;

  @Prop() name?: string;
  @Prop() phone?: string;

  @Prop({ required: true, enum: ['yes', 'no'] })
  hasStore!: 'yes' | 'no';

  @Prop({ required: true, enum: ['Salla', 'Zid', 'Shopify', 'WooCommerce', 'None'] })
  platform!: 'Salla' | 'Zid' | 'Shopify' | 'WooCommerce' | 'None';

  @Prop({ required: true, enum: ['assistant', 'mini-store', 'both'] })
  interest!: 'assistant' | 'mini-store' | 'both';

  @Prop() notes?: string;

  @Prop() utm_source?: string;
  @Prop() utm_medium?: string;
  @Prop() utm_campaign?: string;
  @Prop() utm_term?: string;
  @Prop() utm_content?: string;
  @Prop() pageUrl?: string;
  @Prop() referrer?: string;

  @Prop() sessionId?: string;
  @Prop() ip?: string;
  @Prop() userAgent?: string;
}

export const WaitlistLeadSchema = SchemaFactory.createForClass(WaitlistLead);
WaitlistLeadSchema.index({ email: 1, createdAt: 1 });

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AuditLogDocument = AuditLog & Document;

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ required: true, index: true })
  orderId: string;

  @Prop({ required: true })
  action: string;

  @Prop()
  previousStatus?: string;

  @Prop()
  newStatus?: string;

  @Prop({ required: true, default: Date.now })
  timestamp: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

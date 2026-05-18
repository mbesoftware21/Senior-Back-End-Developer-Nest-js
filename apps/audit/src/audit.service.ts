import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema';

@Injectable()
export class AuditService {
  constructor(
    @InjectModel(AuditLog.name) private readonly auditLogModel: Model<AuditLogDocument>,
  ) {}

  async createLog(payload: any): Promise<void> {
    const createdLog = new this.auditLogModel({
      orderId: payload.orderId,
      action: payload.action,
      previousStatus: payload.previousStatus,
      newStatus: payload.newStatus,
      timestamp: payload.timestamp || new Date(),
    });
    
    await createdLog.save();
    console.log(`[Audit] Evento asegurado en MongoDB: Acción [${payload.action}] en Orden #${payload.orderId}`);
  }

  async findByOrderId(orderId: string): Promise<AuditLog[]> {
    return this.auditLogModel.find({ orderId }).sort({ timestamp: -1 }).exec();
  }
}

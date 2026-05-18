import { Controller, Get, Param } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AuditService } from './audit.service';
import { ApiTags, ApiOperation, ApiSecurity } from '@nestjs/swagger';

@ApiTags('Audit')
@ApiSecurity('ApiKey')
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @EventPattern('audit.log.created')
  async handleAuditLogCreated(@Payload() data: any) {
    if (!data) return;
    await this.auditService.createLog(data);
  }

  @Get(':orderId')
  @ApiOperation({ summary: 'Obtener historial de una orden', description: 'Busca todos los eventos relacionados a una orden en MongoDB' })
  async getHistory(@Param('orderId') orderId: string) {
    console.log(`[Audit HTTP] Consultando historial para orden: ${orderId}`);
    return this.auditService.findByOrderId(orderId);
  }
}

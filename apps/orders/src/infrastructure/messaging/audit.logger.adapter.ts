import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { IAuditLogger, AuditLogEvent } from '../../domain/ports/audit.logger.port';

@Injectable()
export class AuditLoggerTcpAdapter implements IAuditLogger {
  constructor(
    @Inject('AUDIT_TCP_CLIENT') private readonly client: ClientProxy,
  ) {}

  logEvent(event: AuditLogEvent): void {
    this.client.emit('audit.log.created', event);
  }
}

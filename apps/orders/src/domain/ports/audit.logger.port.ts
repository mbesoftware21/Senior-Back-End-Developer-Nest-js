export interface AuditLogEvent {
  orderId: string;
  action: string;
  previousStatus?: string;
  newStatus?: string;
  timestamp: Date;
}

/**
 * Puerto Secundario (Interface) para el Logger de Auditoría
 * Lo implementará la Infraestructura para enviar los eventos por TCP.
 */
export interface IAuditLogger {
  logEvent(event: AuditLogEvent): void;
}

export const IAuditLogger = Symbol('IAuditLogger');

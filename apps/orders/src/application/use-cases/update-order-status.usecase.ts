import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { IOrderRepository } from '../../domain/ports/order.repository.port';
import { IAuditLogger } from '../../domain/ports/audit.logger.port';
import { OrderStatus } from '../../domain/enums/order-status.enum';
import { Order } from '../../domain/entities/order';

@Injectable()
export class UpdateOrderStatusUseCase {
  constructor(
    @Inject(IOrderRepository) private readonly orderRepository: IOrderRepository,
    @Inject(IAuditLogger) private readonly auditLogger: IAuditLogger,
  ) {}

  async execute(orderId: string, newStatus: OrderStatus): Promise<Order> {
    // 1. Recuperar datos desde la base de datos a través del puerto
    let order;
    try {
      order = await this.orderRepository.findById(orderId);
    } catch (err) {
      throw new BadRequestException(`ID de orden inválido: ${orderId}`);
    }

    if (!order) {
      throw new NotFoundException(`La orden con id ${orderId} no fue encontrada.`);
    }

    const previousStatus = order.status;

    // 2. Delegar la verificación y transición a la Entidad Pura de Dominio
    try {
      order.transitionTo(newStatus);
    } catch (err) {
      throw new BadRequestException(err instanceof Error ? err.message : 'Cambio de estado inválido');
    }

    // 3. Persistir en la base de datos mediante de la interfaz
    const updatedOrder = await this.orderRepository.updateStatus(orderId, order.status);

    // 4. Emitir evento de Auditoría con el tracking del estado
    this.auditLogger.logEvent({
      orderId: updatedOrder.id!,
      action: 'STATUS_UPDATED',
      previousStatus: previousStatus,
      newStatus: updatedOrder.status,
      timestamp: new Date(),
    });

    return updatedOrder;
  }
}

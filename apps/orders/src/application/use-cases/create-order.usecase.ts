import { Inject, Injectable } from '@nestjs/common';
import { IOrderRepository } from '../../domain/ports/order.repository.port';
import { IAuditLogger } from '../../domain/ports/audit.logger.port';
import { Order, OrderItemProps } from '../../domain/entities/order';
import { OrderStatus } from '../../domain/enums/order-status.enum';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(IOrderRepository) private readonly orderRepository: IOrderRepository,
    @Inject(IAuditLogger) private readonly auditLogger: IAuditLogger,
  ) {}

  async execute(userId: string, items: OrderItemProps[], availableStock: number): Promise<Order> {
    // 1. Validar Stock (Regla de negocio)
    const totalItemsRequested = items.reduce((acc, item) => acc + item.quantity, 0);
    if (availableStock < totalItemsRequested) {
      throw new Error(`Stock insuficiente. Solicitado: ${totalItemsRequested}, Disponible: ${availableStock}`);
    }

    // 2. Crear la entidad pura de Dominio
    const order = new Order({
      userId,
      items,
      status: OrderStatus.PENDING,
    });

    // 3. Persistir usando la interfaz (Infraestructura / BD)
    const savedOrder = await this.orderRepository.create(order);

    // 4. Emitir el evento de Auditoría por TCP
    this.auditLogger.logEvent({
      orderId: savedOrder.id!,
      action: 'ORDER_CREATED',
      newStatus: savedOrder.status,
      timestamp: new Date(),
    });

    return savedOrder;
  }
}

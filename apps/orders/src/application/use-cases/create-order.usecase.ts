import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { IOrderRepository } from '../../domain/ports/order.repository.port';
import { IAuditLogger } from '../../domain/ports/audit.logger.port';
import { Order, OrderItemProps } from '../../domain/entities/order';
import { OrderStatus } from '../../domain/enums/order-status.enum';
import { IProductRepository } from '../../domain/ports/product.repository.port';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(IOrderRepository) private readonly orderRepository: IOrderRepository,
    @Inject(IProductRepository) private readonly productRepository: IProductRepository,
    @Inject(IAuditLogger) private readonly auditLogger: IAuditLogger,
  ) {}

  async execute(userId: string, items: OrderItemProps[]): Promise<Order> {
    for (const item of items) {
      let product;
      try {
        product = await this.productRepository.findById(item.productId);
      } catch (err) {
        throw new BadRequestException(`ID de producto inválido: ${item.productId}`);
      }
      
      if (!product) {
        throw new NotFoundException(`Producto no encontrado: ${item.productId}`);
      }

      if (!product.hasStock(item.quantity)) {
        throw new BadRequestException(`Stock insuficiente para ${product.name}. Disponible: ${product.stock}, Solicitado: ${item.quantity}`);
      }

      product.decreaseStock(item.quantity);
      await this.productRepository.updateStock(product.id!, product.stock);
    }

    const order = new Order({
      userId,
      items,
      status: OrderStatus.PENDING,
    });

    const savedOrder = await this.orderRepository.create(order);

    this.auditLogger.logEvent({
      orderId: savedOrder.id!,
      action: 'ORDER_CREATED',
      newStatus: savedOrder.status,
      timestamp: new Date(),
    });

    return savedOrder;
  }
}

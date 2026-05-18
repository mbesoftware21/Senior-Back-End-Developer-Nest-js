import { Inject, Injectable } from '@nestjs/common';
import { IOrderRepository } from '../../domain/ports/order.repository.port';
import { OrderStatus } from '../../domain/enums/order-status.enum';
import { PaginatedOrdersResponseDto } from '../../presentation/dto/paginated-orders-response.dto';

@Injectable()
export class FindOrdersUseCase {
  constructor(
    @Inject(IOrderRepository) private readonly orderRepository: IOrderRepository,
  ) {}

  async execute(
    filters?: { status?: OrderStatus; userId?: string },
    pagination?: { page: number; limit: number },
  ): Promise<PaginatedOrdersResponseDto> {
    const { data, total } = await this.orderRepository.findAll(filters, pagination);
    return new PaginatedOrdersResponseDto(data, total, pagination?.page || 1, pagination?.limit || 10);
  }

  async search(
    keyword: string,
    pagination?: { page: number; limit: number },
  ): Promise<PaginatedOrdersResponseDto> {
    const { data, total } = await this.orderRepository.search(keyword, pagination);
    return new PaginatedOrdersResponseDto(data, total, pagination?.page || 1, pagination?.limit || 10);
  }
}

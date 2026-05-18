import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IOrderRepository } from '../../../domain/ports/order.repository.port';
import { Order } from '../../../domain/entities/order';
import { OrderStatus } from '../../../domain/enums/order-status.enum';
import { OrderOrmEntity } from '../entities/order.orm-entity';

@Injectable()
export class OrderRepositoryAdapter implements IOrderRepository {
  constructor(
    @InjectRepository(OrderOrmEntity)
    private readonly repository: Repository<OrderOrmEntity>,
  ) {}

  async create(order: Order): Promise<Order> {
    const ormEntity = this.repository.create({
      userId: order.userId,
      items: order.items,
      status: order.status,
    });
    const saved = await this.repository.save(ormEntity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Order | null> {
    const ormEntity = await this.repository.findOne({ where: { id } });
    if (!ormEntity) return null;
    return this.toDomain(ormEntity);
  }

  async findAll(
    filters?: { status?: OrderStatus; userId?: string },
    pagination?: { page: number; limit: number },
  ): Promise<{ data: Order[]; total: number }> {
    const { page = 1, limit = 10 } = pagination || {};
    const skip = (page - 1) * limit;

    const [entities, total] = await this.repository.findAndCount({
      where: {
        ...(filters?.status && { status: filters.status }),
        ...(filters?.userId && { userId: filters.userId }),
      },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data: entities.map((e) => this.toDomain(e)),
      total,
    };
  }

  async updateStatus(id: string, newStatus: OrderStatus): Promise<Order> {
    await this.repository.update(id, { status: newStatus });
    return (await this.findById(id))!;
  }

  async search(
    keyword: string,
    pagination?: { page: number; limit: number },
  ): Promise<{ data: Order[]; total: number }> {
    const { page = 1, limit = 10 } = pagination || {};
    const skip = (page - 1) * limit;

    const queryBuilder = this.repository.createQueryBuilder('o');

    queryBuilder.where(
      `(to_tsvector('simple', o."userId") || to_tsvector('simple', o.items::text)) @@ plainto_tsquery('simple', :query)`,
      {
        query: keyword,
      },
    );

    const [ormEntities, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data: ormEntities.map((e) => this.toDomain(e)),
      total,
    };
  }

  private toDomain(ormEntity: OrderOrmEntity): Order {
    return new Order({
      id: ormEntity.id,
      userId: ormEntity.userId,
      items: ormEntity.items,
      status: ormEntity.status,
      createdAt: ormEntity.createdAt,
      updatedAt: ormEntity.updatedAt,
    });
  }
}

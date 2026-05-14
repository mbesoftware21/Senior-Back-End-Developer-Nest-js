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

  async findAll(): Promise<Order[]> {
    const ormEntities = await this.repository.find();
    return ormEntities.map(e => this.toDomain(e));
  }

  async updateStatus(id: string, newStatus: OrderStatus): Promise<Order> {
    await this.repository.update(id, { status: newStatus });
    return (await this.findById(id))!;
  }

  // BONUS: Full-Text Search usando `to_tsvector` nativo de PostgreSQL
  async search(keyword: string): Promise<Order[]> {
    const ormEntities = await this.repository
      .createQueryBuilder('order')
      .where(`to_tsvector('simple', order."userId" || ' ' || order.status::text) @@ to_tsquery('simple', :query)`, {
        query: `${keyword}:*`, // Busca prefijos
      })
      .getMany();
    return ormEntities.map(e => this.toDomain(e));
  }

  // Mapeador (Mapper): Convierte infraestrucutra ORM a dominio puro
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

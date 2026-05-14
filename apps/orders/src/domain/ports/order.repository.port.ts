import { Order, OrderStatus } from '../entities/order';

/**
 * Puerto Secundario (Interface)
 * Lo implementará la capa de Infraestructura para hablar con PostgreSQL.
 */
export interface IOrderRepository {
  create(order: Order): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  findAll(): Promise<Order[]>;
  updateStatus(id: string, newStatus: OrderStatus): Promise<Order>;
  search(keyword: string): Promise<Order[]>; // BONUS: Full-Text Search
}

// Token de Inyección de Dependencias
export const IOrderRepository = Symbol('IOrderRepository');

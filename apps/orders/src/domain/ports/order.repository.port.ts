import { Order } from '../entities/order';
import { OrderStatus } from '../enums/order-status.enum';

/**
 * Puerto Secundario (Interface)
 * Lo implementará la capa de Infraestructura para hablar con PostgreSQL.
 */
export interface IOrderRepository {
  create(order: Order): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  findAll(filters?: { status?: OrderStatus; userId?: string }, pagination?: { page: number; limit: number }): Promise<{ data: Order[]; total: number }>;
  updateStatus(id: string, newStatus: OrderStatus): Promise<Order>;
  search(keyword: string, pagination?: { page: number; limit: number }): Promise<{ data: Order[]; total: number }>; // BONUS: Full-Text Search
}

// Token de Inyección de Dependencias
export const IOrderRepository = Symbol('IOrderRepository');

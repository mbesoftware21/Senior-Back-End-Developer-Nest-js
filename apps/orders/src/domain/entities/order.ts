import { OrderStatus } from '../enums/order-status.enum';

export interface OrderItemProps {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface OrderProps {
  id?: string;
  userId: string;
  items: OrderItemProps[];
  status: OrderStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Order {
  public id?: string;
  public userId: string;
  public items: OrderItemProps[];
  public status: OrderStatus;
  public createdAt: Date;
  public updatedAt: Date;

  constructor(props: OrderProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.items = props.items;
    this.status = props.status;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  // Máquina de estados lógicos: reglas de negocio Puras.
  canTransitionTo(newStatus: OrderStatus): boolean {
    const transitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.PROCESSING],
      [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
      [OrderStatus.DELIVERED]: [],
      [OrderStatus.CANCELLED]: [],
    };
    return transitions[this.status].includes(newStatus);
  }

  transitionTo(newStatus: OrderStatus): void {
    if (!this.canTransitionTo(newStatus)) {
      throw new Error(`Transición inválida: No se puede cambiar la orden de ${this.status} a ${newStatus}`);
    }
    this.status = newStatus;
    this.updatedAt = new Date();
  }

  // Regla de Negocio: Calcular el Total
  getTotal(): number {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }
}

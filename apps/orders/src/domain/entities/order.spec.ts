import { Order } from './order';
import { OrderStatus } from '../enums/order-status.enum';

describe('Order Entity', () => {
  const getDefaultProps = () => ({
    userId: 'user-1',
    items: [
      { productId: 'p1', name: 'Item 1', quantity: 2, price: 10 },
      { productId: 'p2', name: 'Item 2', quantity: 1, price: 50 },
    ],
    status: OrderStatus.PENDING,
  });

  it('should calculate total correctly', () => {
    const order = new Order(getDefaultProps());
    expect(order.getTotal()).toBe(70);
  });

  it('should allow valid transitions', () => {
    const order = new Order(getDefaultProps());
    expect(order.canTransitionTo(OrderStatus.PROCESSING)).toBe(true);
    order.transitionTo(OrderStatus.PROCESSING);
    expect(order.status).toBe(OrderStatus.PROCESSING);
  });

  it('should throw error on invalid transition', () => {
    const order = new Order(getDefaultProps());
    expect(() => order.transitionTo(OrderStatus.SHIPPED)).toThrow('Transición inválida');
  });

  it('should allow shipping after processing', () => {
    const order = new Order({ ...getDefaultProps(), status: OrderStatus.PROCESSING });
    expect(order.canTransitionTo(OrderStatus.SHIPPED)).toBe(true);
    order.transitionTo(OrderStatus.SHIPPED);
    expect(order.status).toBe(OrderStatus.SHIPPED);
  });
});

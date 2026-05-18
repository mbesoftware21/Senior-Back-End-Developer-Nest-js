import { CreateOrderDto } from './create-order.dto';
import { UpdateOrderStatusDto } from './update-order-status.dto';
import { OrderStatus } from '../../domain/enums/order-status.enum';

describe('DTOs', () => {
  it('should instantiate CreateOrderDto', () => {
    const dto = new CreateOrderDto();
    dto.userId = '1';
    dto.items = [];
    expect(dto.userId).toBe('1');
  });

  it('should instantiate UpdateOrderStatusDto', () => {
    const dto = new UpdateOrderStatusDto();
    dto.status = OrderStatus.PROCESSING;
    expect(dto.status).toBe(OrderStatus.PROCESSING);
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { OrdersController } from './orders.controller';
import { CreateOrderUseCase } from '../application/use-cases/create-order.usecase';
import { UpdateOrderStatusUseCase } from '../application/use-cases/update-order-status.usecase';
import { FindOrdersUseCase } from '../application/use-cases/find-orders.usecase';
import { OrderStatus } from '../domain/enums/order-status.enum';
import { ApiKeyGuard } from './guards/api-key.guard';

describe('OrdersController', () => {
  let controller: OrdersController;
  let createUseCase: jest.Mocked<CreateOrderUseCase>;
  let updateUseCase: jest.Mocked<UpdateOrderStatusUseCase>;
  let findUseCase: jest.Mocked<FindOrdersUseCase>;

  beforeEach(async () => {
    const mockCreateUseCase = {
      execute: jest.fn(),
    };
    const mockUpdateUseCase = {
      execute: jest.fn(),
    };
    const mockFindUseCase = {
      execute: jest.fn(),
      search: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        { provide: CreateOrderUseCase, useValue: mockCreateUseCase },
        { provide: UpdateOrderStatusUseCase, useValue: mockUpdateUseCase },
        { provide: FindOrdersUseCase, useValue: mockFindUseCase },
      ],
    })
    .overrideGuard(ApiKeyGuard)
    .useValue({ canActivate: () => true })
    .compile();

    controller = module.get<OrdersController>(OrdersController);
    createUseCase = module.get(CreateOrderUseCase) as any;
    updateUseCase = module.get(UpdateOrderStatusUseCase) as any;
    findUseCase = module.get(FindOrdersUseCase) as any;
  });

  it('should call createOrderUseCase.execute', async () => {
    const dto = { userId: 'user-1', items: [] };
    await controller.createOrder(dto);
    expect(createUseCase.execute).toHaveBeenCalledWith(dto.userId, dto.items);
  });

  it('should call updateOrderStatusUseCase.execute', async () => {
    const orderId = '123';
    const dto = { status: OrderStatus.PROCESSING };
    await controller.updateStatus(orderId, dto);
    expect(updateUseCase.execute).toHaveBeenCalledWith(orderId, dto.status);
  });

  it('should call findOrdersUseCase.execute', async () => {
    const query = { status: OrderStatus.PENDING, userId: 'u1' };
    await controller.findAll(query.status, query.userId, 1, 10);
    expect(findUseCase.execute).toHaveBeenCalledWith(
      { status: query.status, userId: query.userId },
      { page: 1, limit: 10 }
    );
  });

  it('should call findOrdersUseCase.search', async () => {
    const q = 'test';
    await controller.search(q, 1, 10);
    expect(findUseCase.search).toHaveBeenCalledWith(q, { page: 1, limit: 10 });
  });
});

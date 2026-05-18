import { Test, TestingModule } from '@nestjs/testing';
import { UpdateOrderStatusUseCase } from './update-order-status.usecase';
import { IOrderRepository } from '../../domain/ports/order.repository.port';
import { IAuditLogger } from '../../domain/ports/audit.logger.port';
import { Order } from '../../domain/entities/order';
import { OrderStatus } from '../../domain/enums/order-status.enum';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('UpdateOrderStatusUseCase', () => {
  let useCase: UpdateOrderStatusUseCase;
  let orderRepo: jest.Mocked<IOrderRepository>;
  let auditLogger: jest.Mocked<IAuditLogger>;

  beforeEach(async () => {
    const mockOrderRepo = { findById: jest.fn(), updateStatus: jest.fn() };
    const mockAuditLogger = { logEvent: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateOrderStatusUseCase,
        { provide: IOrderRepository, useValue: mockOrderRepo },
        { provide: IAuditLogger, useValue: mockAuditLogger },
      ],
    }).compile();

    useCase = module.get<UpdateOrderStatusUseCase>(UpdateOrderStatusUseCase);
    orderRepo = module.get(IOrderRepository);
    auditLogger = module.get(IAuditLogger);
  });

  it('should update status successfully', async () => {
    const order = new Order({ userId: 'u', items: [], status: OrderStatus.PENDING });
    orderRepo.findById.mockResolvedValue(order);
    orderRepo.updateStatus.mockResolvedValue({ ...order, status: OrderStatus.PROCESSING } as any);

    const result = await useCase.execute('o1', OrderStatus.PROCESSING);

    expect(result.status).toBe(OrderStatus.PROCESSING);
    expect(auditLogger.logEvent).toHaveBeenCalled();
  });

  it('should throw NotFoundException if order not found', async () => {
    orderRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('o', OrderStatus.PROCESSING)).rejects.toThrow(NotFoundException);
  });

  it('should throw BadRequestException on invalid transition', async () => {
    const order = new Order({ userId: 'u', items: [], status: OrderStatus.PENDING });
    orderRepo.findById.mockResolvedValue(order);
    await expect(useCase.execute('o', OrderStatus.SHIPPED)).rejects.toThrow(BadRequestException);
  });
});

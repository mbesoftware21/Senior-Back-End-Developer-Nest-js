import { Test, TestingModule } from '@nestjs/testing';
import { CreateOrderUseCase } from './create-order.usecase';
import { IOrderRepository } from '../../domain/ports/order.repository.port';
import { IProductRepository } from '../../domain/ports/product.repository.port';
import { IAuditLogger } from '../../domain/ports/audit.logger.port';
import { Order } from '../../domain/entities/order';
import { Product } from '../../domain/entities/product';
import { OrderStatus } from '../../domain/enums/order-status.enum';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('CreateOrderUseCase', () => {
  let useCase: CreateOrderUseCase;
  let orderRepo: jest.Mocked<IOrderRepository>;
  let productRepo: jest.Mocked<IProductRepository>;
  let auditLogger: jest.Mocked<IAuditLogger>;

  beforeEach(async () => {
    const mockOrderRepo = { create: jest.fn() };
    const mockProductRepo = { findById: jest.fn(), updateStock: jest.fn(), findAll: jest.fn(), save: jest.fn() };
    const mockAuditLogger = { logEvent: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateOrderUseCase,
        { provide: IOrderRepository, useValue: mockOrderRepo },
        { provide: IProductRepository, useValue: mockProductRepo },
        { provide: IAuditLogger, useValue: mockAuditLogger },
      ],
    }).compile();

    useCase = module.get<CreateOrderUseCase>(CreateOrderUseCase);
    orderRepo = module.get(IOrderRepository);
    productRepo = module.get(IProductRepository);
    auditLogger = module.get(IAuditLogger);
  });

  it('should create an order successfully', async () => {
    const userId = 'u1';
    const items = [{ productId: 'p1', name: 'Product 1', quantity: 1, price: 100 }];
    const product = new Product({ id: 'p1', name: 'Product 1', stock: 10, price: 100 });

    productRepo.findById.mockResolvedValue(product);
    orderRepo.create.mockImplementation(async (o) => ({ ...o, id: 'o1' } as any));

    const result = await useCase.execute(userId, items);

    expect(result.id).toBe('o1');
    expect(product.stock).toBe(9);
    expect(productRepo.updateStock).toHaveBeenCalled();
    expect(auditLogger.logEvent).toHaveBeenCalled();
  });

  it('should throw NotFoundException if product not found', async () => {
    productRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('u', [{ productId: 'p', name: 'n', quantity: 1, price: 1 }]))
      .rejects.toThrow(NotFoundException);
  });

  it('should throw BadRequestException if stock is insufficient', async () => {
    const product = new Product({ name: 'n', stock: 0, price: 1 });
    productRepo.findById.mockResolvedValue(product);
    await expect(useCase.execute('u', [{ productId: 'p', name: 'n', quantity: 1, price: 1 }]))
      .rejects.toThrow(BadRequestException);
  });
});

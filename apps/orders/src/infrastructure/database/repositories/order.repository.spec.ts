import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { OrderRepositoryAdapter } from './order.repository';
import { OrderOrmEntity } from '../entities/order.orm-entity';
import { OrderStatus } from '../../../domain/enums/order-status.enum';
import { Order } from '../../../domain/entities/order';

describe('OrderRepositoryAdapter', () => {
  let adapter: OrderRepositoryAdapter;
  let repository: any;

  const mockData = { id: '1', userId: 'u', items: [], status: 'PENDING', createdAt: new Date(), updatedAt: new Date() };

  const mockQueryBuilder = {
    where: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[mockData], 1]),
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn().mockImplementation((d) => d),
      save: jest.fn().mockImplementation((d) => Promise.resolve({ ...d, id: '1', createdAt: new Date(), updatedAt: new Date() })),
      findOne: jest.fn(),
      findAndCount: jest.fn().mockResolvedValue([[mockData], 1]),
      update: jest.fn().mockResolvedValue({}),
      createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderRepositoryAdapter,
        { provide: getRepositoryToken(OrderOrmEntity), useValue: mockRepository },
      ],
    }).compile();

    adapter = module.get<OrderRepositoryAdapter>(OrderRepositoryAdapter);
    repository = module.get(getRepositoryToken(OrderOrmEntity));
  });

  it('should create and map order', async () => {
    const order = new Order({ userId: 'u1', items: [], status: OrderStatus.PENDING });
    const result = await adapter.create(order);
    expect(result.id).toBe('1');
  });

  it('should find and map by id', async () => {
    repository.findOne.mockResolvedValue(mockData);
    const result = await adapter.findById('1');
    expect(result?.id).toBe('1');
  });

  it('should handle null findById', async () => {
    repository.findOne.mockResolvedValue(null);
    const result = await adapter.findById('invalid');
    expect(result).toBeNull();
  });

  it('should find all and map data', async () => {
    const result = await adapter.findAll({ status: OrderStatus.PENDING }, { page: 1, limit: 10 });
    expect(result.data.length).toBe(1);
    expect(result.data[0].id).toBe('1');
  });

  it('should search and map data', async () => {
    const result = await adapter.search('test', { page: 1, limit: 10 });
    expect(result.data.length).toBe(1);
  });
});

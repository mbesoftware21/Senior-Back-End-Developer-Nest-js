import { Test, TestingModule } from '@nestjs/testing';
import { FindOrdersUseCase } from './find-orders.usecase';
import { IOrderRepository } from '../../domain/ports/order.repository.port';

describe('FindOrdersUseCase', () => {
  let useCase: FindOrdersUseCase;
  let orderRepo: jest.Mocked<IOrderRepository>;

  beforeEach(async () => {
    const mockOrderRepo = { findAll: jest.fn(), search: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindOrdersUseCase,
        { provide: IOrderRepository, useValue: mockOrderRepo },
      ],
    }).compile();

    useCase = module.get<FindOrdersUseCase>(FindOrdersUseCase);
    orderRepo = module.get(IOrderRepository);
  });

  it('should call findAll', async () => {
    orderRepo.findAll.mockResolvedValue({ data: [], total: 0 });
    await useCase.execute({ userId: 'u1' }, { page: 1, limit: 10 });
    expect(orderRepo.findAll).toHaveBeenCalled();
  });

  it('should call search', async () => {
    orderRepo.search.mockResolvedValue({ data: [], total: 0 });
    await useCase.search('keyword', { page: 1, limit: 10 });
    expect(orderRepo.search).toHaveBeenCalledWith('keyword', { page: 1, limit: 10 });
  });
});

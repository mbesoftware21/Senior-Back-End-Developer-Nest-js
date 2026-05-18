import { Test, TestingModule } from '@nestjs/testing';
import { SeedService } from './seed.service';
import { IProductRepository } from '../../domain/ports/product.repository.port';

describe('SeedService', () => {
  let service: SeedService;
  let productRepo: jest.Mocked<IProductRepository>;

  beforeEach(async () => {
    const mockProductRepo = { findAll: jest.fn(), save: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SeedService,
        { provide: IProductRepository, useValue: mockProductRepo },
      ],
    }).compile();

    service = module.get<SeedService>(SeedService);
    productRepo = module.get(IProductRepository);
  });

  it('should seed data if no products exist', async () => {
    productRepo.findAll.mockResolvedValue([]);
    await service.onApplicationBootstrap();
    expect(productRepo.save).toHaveBeenCalled();
  });

  it('should not seed if products exist', async () => {
    productRepo.findAll.mockResolvedValue([{ id: '1' } as any]);
    await service.onApplicationBootstrap();
    expect(productRepo.save).not.toHaveBeenCalled();
  });
});

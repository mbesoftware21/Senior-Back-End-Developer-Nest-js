import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductRepositoryAdapter } from './product.repository';
import { ProductOrmEntity } from '../entities/product.orm-entity';
import { Product } from '../../../domain/entities/product';

describe('ProductRepositoryAdapter', () => {
  let adapter: ProductRepositoryAdapter;
  let repository: any;

  const mockProduct = { id: 'p1', name: 'P', price: 10, stock: 5 };

  beforeEach(async () => {
    const mockRepository = {
      findOne: jest.fn(),
      find: jest.fn().mockResolvedValue([mockProduct]),
      update: jest.fn().mockResolvedValue({}),
      save: jest.fn().mockImplementation((p) => Promise.resolve(p)),
      create: jest.fn().mockImplementation((p) => p),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductRepositoryAdapter,
        { provide: getRepositoryToken(ProductOrmEntity), useValue: mockRepository },
      ],
    }).compile();

    adapter = module.get<ProductRepositoryAdapter>(ProductRepositoryAdapter);
    repository = module.get(getRepositoryToken(ProductOrmEntity));
  });

  it('should find and map by id', async () => {
    repository.findOne.mockResolvedValue(mockProduct);
    const result = await adapter.findById('p1');
    expect(result?.id).toBe('p1');
  });

  it('should find all and map', async () => {
    const result = await adapter.findAll();
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('p1');
  });

  it('should save and map product', async () => {
    const p = new Product({ name: 'N', price: 1, stock: 1 });
    const result = await adapter.save(p);
    expect(result.name).toBe('N');
  });
});

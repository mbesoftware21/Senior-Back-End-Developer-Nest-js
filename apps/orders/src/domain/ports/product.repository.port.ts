import { Product } from '../entities/product';

export interface IProductRepository {
  findById(id: string): Promise<Product | null>;
  updateStock(id: string, newStock: number): Promise<void>;
  findAll(): Promise<Product[]>;
  save(product: Product): Promise<Product>;
}

export const IProductRepository = Symbol('IProductRepository');

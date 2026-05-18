import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IProductRepository } from '../../../domain/ports/product.repository.port';
import { Product } from '../../../domain/entities/product';
import { ProductOrmEntity } from '../entities/product.orm-entity';

@Injectable()
export class ProductRepositoryAdapter implements IProductRepository {
  constructor(
    @InjectRepository(ProductOrmEntity)
    private readonly repository: Repository<ProductOrmEntity>,
  ) {}

  async findById(id: string): Promise<Product | null> {
    const ormEntity = await this.repository.findOne({ where: { id } });
    if (!ormEntity) return null;
    return this.toDomain(ormEntity);
  }

  async updateStock(id: string, newStock: number): Promise<void> {
    await this.repository.update(id, { stock: newStock });
  }

  async findAll(): Promise<Product[]> {
    const ormEntities = await this.repository.find();
    return ormEntities.map((e) => this.toDomain(e));
  }

  async save(product: Product): Promise<Product> {
    const ormEntity = this.repository.create({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      stock: product.stock,
    });
    const saved = await this.repository.save(ormEntity);
    return this.toDomain(saved);
  }

  private toDomain(ormEntity: ProductOrmEntity): Product {
    return new Product({
      id: ormEntity.id,
      name: ormEntity.name,
      price: Number(ormEntity.price),
      stock: ormEntity.stock,
    });
  }
}

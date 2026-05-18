import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { IProductRepository } from '../../domain/ports/product.repository.port';
import { Product } from '../../domain/entities/product';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @Inject(IProductRepository) private readonly productRepo: IProductRepository,
  ) {}

  async onApplicationBootstrap() {
    let products = await this.productRepo.findAll();
    if (products.length === 0) {
      console.log('🌱 Seeding initial products...');
      await this.productRepo.save(
        new Product({ name: 'Laptop Pro 16', price: 1500, stock: 10 }),
      );
      await this.productRepo.save(
        new Product({ name: 'Mouse Inalámbrico', price: 25, stock: 50 }),
      );
      await this.productRepo.save(
        new Product({ name: 'Teclado Mecánico', price: 80, stock: 0 }), // Sin stock para pruebas
      );
      console.log('✅ Seeding complete.');
      products = await this.productRepo.findAll();
    }

    console.log('\n📦 Current Product Stock in Database:');
    const tableData = products.map(p => ({
      ID: p.id,
      Name: p.name,
      Stock: p.stock,
      Price: `$${p.price.toFixed(2)}`
    }));
    console.table(tableData);
  }
}

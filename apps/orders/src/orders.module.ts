import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsModule, Transport } from '@nestjs/microservices';

// Presentation
import { OrdersController } from './presentation/orders.controller';

// Application
import { CreateOrderUseCase } from './application/use-cases/create-order.usecase';
import { UpdateOrderStatusUseCase } from './application/use-cases/update-order-status.usecase';
import { FindOrdersUseCase } from './application/use-cases/find-orders.usecase';

// Infrastructure
import { OrderOrmEntity } from './infrastructure/database/entities/order.orm-entity';
import { ProductOrmEntity } from './infrastructure/database/entities/product.orm-entity';
import { OrderRepositoryAdapter } from './infrastructure/database/repositories/order.repository';
import { ProductRepositoryAdapter } from './infrastructure/database/repositories/product.repository';
import { AuditLoggerTcpAdapter } from './infrastructure/messaging/audit.logger.adapter';
import { SeedService } from './infrastructure/database/seed.service';

// Domain Ports
import { IOrderRepository } from './domain/ports/order.repository.port';
import { IProductRepository } from './domain/ports/product.repository.port';
import { IAuditLogger } from './domain/ports/audit.logger.port';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
      username: process.env.POSTGRES_USER || 'admin',
      password: process.env.POSTGRES_PASSWORD || 'admin123',
      database: process.env.POSTGRES_DB || 'orders_db',
      autoLoadEntities: true,
      synchronize: true, // Only for technical test/development
    }),
    TypeOrmModule.forFeature([OrderOrmEntity, ProductOrmEntity]),
    ClientsModule.registerAsync([
      {
        name: 'AUDIT_TCP_CLIENT',
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: process.env.AUDIT_HOST || 'localhost',
            port: config.get<number>('AUDIT_SERVICE_TCP_PORT') || 3002,
          },
        }),
      },
    ]),
  ],
  controllers: [OrdersController],
  providers: [
    CreateOrderUseCase,
    UpdateOrderStatusUseCase,
    FindOrdersUseCase,
    SeedService,
    {
      provide: IOrderRepository,
      useClass: OrderRepositoryAdapter,
    },
    {
      provide: IProductRepository,
      useClass: ProductRepositoryAdapter,
    },
    {
      provide: IAuditLogger,
      useClass: AuditLoggerTcpAdapter,
    },
  ],
})
export class OrdersModule {}

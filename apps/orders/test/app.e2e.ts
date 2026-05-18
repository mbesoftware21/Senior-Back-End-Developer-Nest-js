import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import request from 'supertest';
import { OrdersModule } from './../src/orders.module';
import { IAuditLogger } from '../src/domain/ports/audit.logger.port';
import { OrderStatus } from '../src/domain/enums/order-status.enum';

describe('OrdersController (e2e)', () => {
  let app: INestApplication;
  const mockApiKey = 'test-api-key';

  const mockLogger = {
    logEvent: jest.fn(),
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [OrdersModule],
    })
    .overrideProvider(IAuditLogger).useValue(mockLogger)
    .overrideProvider('AUDIT_TCP_CLIENT').useValue({
      emit: jest.fn(),
      send: jest.fn(),
    })
    .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    
    const configService = moduleFixture.get<ConfigService>(ConfigService);
    jest.spyOn(configService, 'get').mockImplementation((key: string) => {
      if (key === 'API_KEY') return mockApiKey;
      if (key === 'POSTGRES_HOST') return 'localhost';
      if (key === 'POSTGRES_PORT') return '5432';
      if (key === 'POSTGRES_USER') return 'admin';
      if (key === 'POSTGRES_PASSWORD') return 'admin123';
      if (key === 'POSTGRES_DB') return 'orders_db';
      return null;
    });

    await app.init();
  });

  describe('Security', () => {
    it('should return 401 if X-API-Key is missing', () => {
      return request(app.getHttpServer())
        .post('/orders')
        .send({})
        .expect(401);
    });

    it('should return 401 if X-API-Key is invalid', () => {
      return request(app.getHttpServer())
        .post('/orders')
        .set('X-API-Key', 'wrong-key')
        .send({})
        .expect(401);
    });
  });

  describe('Business Flow', () => {
    it('POST /orders should create an order in Postgres', async () => {
      const createDto = {
        userId: 'user-e2e',
        stock: 10,
        items: [
          { productId: 'p1', name: 'Product 1', quantity: 1, price: 100 }
        ]
      };

      const response = await request(app.getHttpServer())
        .post('/orders')
        .set('X-API-Key', mockApiKey)
        .send(createDto)
        .expect(201);

      expect(response.body.id).toBeDefined();
      expect(response.body.userId).toBe('user-e2e');
      expect(response.body.status).toBe(OrderStatus.PENDING);
    });

    it('PUT /orders/:id/status should update status in Postgres', async () => {
      // 1. Create
      const createResponse = await request(app.getHttpServer())
        .post('/orders')
        .set('X-API-Key', mockApiKey)
        .send({
          userId: 'user-update',
          stock: 5,
          items: [{ productId: 'p1', name: 'P1', quantity: 1, price: 10 }]
        });
      
      const orderId = createResponse.body.id;

      // 2. Update
      const response = await request(app.getHttpServer())
        .put(`/orders/${orderId}/status`)
        .set('X-API-Key', mockApiKey)
        .send({ status: OrderStatus.PROCESSING })
        .expect(200);

      expect(response.body.status).toBe(OrderStatus.PROCESSING);
      expect(mockLogger.logEvent).toHaveBeenCalled();
    });
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });
});

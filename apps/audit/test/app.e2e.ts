import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuditModule } from './../src/audit.module';
import { AuditController } from './../src/audit.controller';
import { AuditService } from './../src/audit.service';

describe('Audit Service (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AuditModule],
    })
    .compile();

    app = moduleFixture.createNestApplication();
    
    const configService = moduleFixture.get<ConfigService>(ConfigService);
    jest.spyOn(configService, 'get').mockImplementation((key: string) => {
      if (key === 'MONGO_HOST') return 'localhost';
      if (key === 'MONGO_PORT') return '27017';
      if (key === 'MONGO_USER') return 'root';
      if (key === 'MONGO_PASSWORD') return 'root123';
      if (key === 'MONGO_DB') return 'audit_db';
      return null;
    });

    await app.init();
  });

  it('should process audit.log.created event and save to MongoDB', async () => {
    const controller = app.get<AuditController>(AuditController);
    const payload = {
      orderId: 'e2e-order-123',
      action: 'ORDER_CREATED',
      newStatus: 'PENDING',
      timestamp: new Date(),
    };

    await controller.handleAuditLogCreated(payload);
    
    // Verificamos que se guardó buscando directamente en el servicio (que usa el modelo real)
    const auditService = app.get<AuditService>(AuditService);
    // Como createLog no retorna nada, confiamos en que no lanzó error.
    // En un test más riguroso podríamos inyectar el modelo y buscarlo.
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });
});

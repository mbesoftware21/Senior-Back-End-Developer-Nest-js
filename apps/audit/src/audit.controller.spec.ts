import { Test, TestingModule } from '@nestjs/testing';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';

describe('AuditController', () => {
  let controller: AuditController;
  let service: jest.Mocked<AuditService>;

  beforeEach(async () => {
    const mockService = {
      createLog: jest.fn(),
      findByOrderId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuditController],
      providers: [
        { provide: AuditService, useValue: mockService },
      ],
    }).compile();

    controller = module.get<AuditController>(AuditController);
    service = module.get(AuditService) as any;
  });

  it('should call service.createLog when handling an event', async () => {
    const payload = { orderId: '1', action: 'CREATED' };
    await controller.handleAuditLogCreated(payload);
    expect(service.createLog).toHaveBeenCalledWith(payload);
  });

  it('should call service.findByOrderId when getting history', async () => {
    const orderId = '123';
    await controller.getHistory(orderId);
    expect(service.findByOrderId).toHaveBeenCalledWith(orderId);
  });
});

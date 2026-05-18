import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { AuditService } from './audit.service';
import { AuditLog } from './schemas/audit-log.schema';

describe('AuditService', () => {
  let service: AuditService;
  let model: any;

  beforeEach(async () => {
    const mockModel = jest.fn().mockImplementation((dto) => ({
      ...dto,
      save: jest.fn().mockResolvedValue(dto),
    }));
    // @ts-ignore
    mockModel.find = jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      }),
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        {
          provide: getModelToken(AuditLog.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    service = module.get<AuditService>(AuditService);
    model = module.get(getModelToken(AuditLog.name));
  });

  it('should save a log entry correctly', async () => {
    const payload = {
      orderId: '123',
      action: 'STATUS_UPDATED',
      previousStatus: 'PENDING',
      newStatus: 'PROCESSING',
      timestamp: new Date(),
    };

    await service.createLog(payload);

    expect(model).toHaveBeenCalledWith(expect.objectContaining({
      orderId: payload.orderId,
      action: payload.action,
    }));
  });

  it('should find logs by orderId', async () => {
    const orderId = '123';
    await service.findByOrderId(orderId);
    expect(model.find).toHaveBeenCalledWith({ orderId });
  });
});

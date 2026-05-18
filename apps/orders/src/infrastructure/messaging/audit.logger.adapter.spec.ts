import { Test, TestingModule } from '@nestjs/testing';
import { AuditLoggerTcpAdapter } from './audit.logger.adapter';
import { ClientProxy } from '@nestjs/microservices';
import { of } from 'rxjs';

describe('AuditLoggerTcpAdapter', () => {
  let adapter: AuditLoggerTcpAdapter;
  let client: jest.Mocked<ClientProxy>;

  beforeEach(async () => {
    const mockClient = {
      emit: jest.fn().mockReturnValue(of({})),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLoggerTcpAdapter,
        { provide: 'AUDIT_TCP_CLIENT', useValue: mockClient },
      ],
    }).compile();

    adapter = module.get<AuditLoggerTcpAdapter>(AuditLoggerTcpAdapter);
    client = module.get('AUDIT_TCP_CLIENT');
  });

  it('should emit event via client', () => {
    const event = {
      orderId: '123',
      action: 'TEST',
      timestamp: new Date(),
    };
    adapter.logEvent(event as any);
    expect(client.emit).toHaveBeenCalledWith('audit.log.created', event);
  });
});

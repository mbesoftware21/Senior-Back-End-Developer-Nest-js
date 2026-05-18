import { ApiKeyGuard } from './api-key.guard';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';

describe('ApiKeyGuard', () => {
  let guard: ApiKeyGuard;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    configService = { get: jest.fn() } as any;
    guard = new ApiKeyGuard(configService);
  });

  it('should return true if API Key matches', () => {
    const context: any = {
      switchToHttp: () => ({
        getRequest: () => ({
          header: (name: string) => (name === 'X-API-Key' ? 'valid-key' : null),
        }),
      }),
    };
    configService.get.mockReturnValue('valid-key');

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should throw UnauthorizedException if API Key is missing', () => {
    const context: any = {
      switchToHttp: () => ({
        getRequest: () => ({
          header: () => null,
        }),
      }),
    };
    configService.get.mockReturnValue('valid-key');

    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException if API Key is incorrect', () => {
    const context: any = {
      switchToHttp: () => ({
        getRequest: () => ({
          header: () => 'wrong-key',
        }),
      }),
    };
    configService.get.mockReturnValue('valid-key');

    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });
});

import { TransformInterceptor } from './transform.interceptor';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of } from 'rxjs';

describe('TransformInterceptor', () => {
  let interceptor: TransformInterceptor<any>;

  beforeEach(() => {
    interceptor = new TransformInterceptor();
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  it('should transform response', (done) => {
    const data = { id: 1 };
    const callHandler: CallHandler = {
      handle: () => of(data),
    };
    const context: any = {
      getType: () => 'http',
    };

    interceptor.intercept(context, callHandler).subscribe((result) => {
      expect(result).toEqual({
        success: true,
        data: data,
        timestamp: expect.any(String),
      });
      done();
    });
  });
});

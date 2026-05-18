import { TransformInterceptor } from './transform.interceptor';
import { of } from 'rxjs';

describe('Audit TransformInterceptor', () => {
  let interceptor: TransformInterceptor<any>;

  beforeEach(() => {
    interceptor = new TransformInterceptor();
  });

  it('should transform response for http', (done) => {
    const data = { id: 1 };
    const callHandler: any = { handle: () => of(data) };
    const context: any = { getType: () => 'http' };

    interceptor.intercept(context, callHandler).subscribe((result) => {
      expect(result).toEqual({
        success: true,
        data: data,
        timestamp: expect.any(String),
      });
      done();
    });
  });

  it('should not transform response for non-http', (done) => {
    const data = { id: 1 };
    const callHandler: any = { handle: () => of(data) };
    const context: any = { getType: () => 'rpc' };

    interceptor.intercept(context, callHandler).subscribe((result) => {
      expect(result).toEqual(data);
      done();
    });
  });
});

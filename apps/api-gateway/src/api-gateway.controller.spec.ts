// /Users/timothyokooboh/Desktop/url-shortener/apps/api-gateway/src/api-gateway.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { HttpException } from '@nestjs/common';
import { of } from 'rxjs';
import { ApiGatewayController } from './api-gateway.controller';

describe('ApiGatewayController', () => {
  const urlShortener = { send: jest.fn() };
  const urlRedirect = { send: jest.fn() };
  const analytics = { emit: jest.fn() };

  let controller: ApiGatewayController;

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [ApiGatewayController],
      providers: [
        { provide: 'URL_SHORTENER_SERVICE', useValue: urlShortener },
        { provide: 'URL_REDIRECT_SERVICE', useValue: urlRedirect },
        { provide: 'URL_ANALYTICS_SERVICE', useValue: analytics },
      ],
    }).compile();

    controller = moduleRef.get(ApiGatewayController);
  });

  it('shortenUrl forwards payload to shortener microservice', async () => {
    const dto = { longUrl: 'https://google.com' };
    urlShortener.send.mockReturnValue(of({ shortUrl: 'abc123', ...dto }));

    const result = controller.shortenUrl(dto as any);

    expect(urlShortener.send).toHaveBeenCalledWith({ cmd: 'shorten-url' }, dto);
    expect(result).toBeDefined();
  });

  it('redirectToLongUrl returns redirect URL and emits analytics', async () => {
    urlRedirect.send.mockReturnValue(of('https://google.com'));

    const result = await controller.redirectToLongUrl({ url: 'abc123' } as any);

    expect(urlRedirect.send).toHaveBeenCalledWith(
      { cmd: 'redirect-url' },
      'abc123',
    );
    expect(analytics.emit).toHaveBeenCalledWith('url-accessed', 'abc123');
    expect(result).toEqual({ url: 'https://google.com' });
  });

  it('redirectToLongUrl throws 404 when URL not found', async () => {
    urlRedirect.send.mockReturnValue(of(null));

    await expect(
      controller.redirectToLongUrl({ url: 'missing' } as any),
    ).rejects.toBeInstanceOf(HttpException);
    expect(analytics.emit).not.toHaveBeenCalled();
  });
});

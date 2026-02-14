import { UrlShortenerController } from './url-shortener.controller';

describe('UrlShortenerController', () => {
  it('delegates to service', async () => {
    const service = {
      shortenUrl: jest.fn().mockResolvedValue({ shortUrl: 'abc123' }),
    };
    const controller = new UrlShortenerController(service as any);

    const dto = { longUrl: 'https://google.com' };
    const result = await controller.shortenUrl(dto as any);

    expect(service.shortenUrl).toHaveBeenCalledWith(dto);
    expect(result).toEqual({ shortUrl: 'abc123' });
  });
});

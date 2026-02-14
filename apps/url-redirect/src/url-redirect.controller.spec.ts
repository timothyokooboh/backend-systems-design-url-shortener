import { UrlRedirectController } from './url-redirect.controller';

describe('UrlRedirectController', () => {
  it('delegates to service', async () => {
    const service = {
      getLongUrl: jest.fn().mockResolvedValue('https://google.com'),
    };
    const controller = new UrlRedirectController(service as any);

    const result = await controller.redirectUrl('abc123');

    expect(service.getLongUrl).toHaveBeenCalledWith('abc123');
    expect(result).toBe('https://google.com');
  });
});

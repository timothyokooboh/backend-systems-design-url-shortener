// /Users/timothyokooboh/Desktop/url-shortener/apps/url-redirect/src/url-redirect.service.spec.ts
import { UrlRedirectService } from './url-redirect.service';

describe('UrlRedirectService', () => {
  const prisma = {
    url: {
      findUnique: jest.fn(),
    },
  };

  const redisGet = jest.fn();
  const redisSet = jest.fn();
  const redisService = {
    getClient: jest.fn().mockReturnValue({
      get: redisGet,
      set: redisSet,
    }),
  };

  let service: UrlRedirectService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UrlRedirectService(prisma as any, redisService as any);
  });

  it('returns cached value when key exists (cache hit)', async () => {
    redisGet.mockResolvedValue('https://google.com');

    const result = await service.getLongUrl('abc123');

    expect(redisGet).toHaveBeenCalledWith('shortUrl:abc123');
    expect(prisma.url.findUnique).not.toHaveBeenCalled();
    expect(redisSet).not.toHaveBeenCalled();
    expect(result).toBe('https://google.com');
  });

  it('reads DB and caches normalized URL on cache miss', async () => {
    redisGet.mockResolvedValue(null);
    prisma.url.findUnique.mockResolvedValue({
      shortUrl: 'abc123',
      longUrl: 'google.com',
    });

    const result = await service.getLongUrl('abc123');

    expect(prisma.url.findUnique).toHaveBeenCalledWith({
      where: { shortUrl: 'abc123' },
    });
    expect(redisSet).toHaveBeenCalledWith(
      'shortUrl:abc123',
      'https://google.com',
      'EX',
      60 * 60,
    );
    expect(result).toBe('https://google.com');
  });

  it('returns null when DB has no record', async () => {
    redisGet.mockResolvedValue(null);
    prisma.url.findUnique.mockResolvedValue(null);

    const result = await service.getLongUrl('missing');

    expect(result).toBeNull();
    expect(redisSet).not.toHaveBeenCalled();
  });

  it('normalizeUrl adds https:// when missing protocol', () => {
    expect(service.normalizeUrl('example.com')).toBe('https://example.com');
  });

  it('normalizeUrl keeps existing http/https unchanged', () => {
    expect(service.normalizeUrl('http://example.com')).toBe(
      'http://example.com',
    );
    expect(service.normalizeUrl('https://example.com')).toBe(
      'https://example.com',
    );
  });
});

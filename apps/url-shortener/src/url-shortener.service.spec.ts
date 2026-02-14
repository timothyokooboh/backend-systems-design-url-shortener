// /Users/timothyokooboh/Desktop/url-shortener/apps/url-shortener/src/url-shortener.service.spec.ts
import { HttpException } from '@nestjs/common';
import { UrlShortenerService } from './url-shortener.service';

describe('UrlShortenerService', () => {
  const prisma = {
    url: {
      create: jest.fn(),
    },
  };

  const idGenerator = {
    generateUniqueInteger: jest.fn(),
    base62Encode: jest.fn(),
  };

  let service: UrlShortenerService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UrlShortenerService(prisma as any, idGenerator as any);
  });

  it('creates short URL using generated base62 id', async () => {
    idGenerator.generateUniqueInteger.mockReturnValue(123456);
    idGenerator.base62Encode.mockReturnValue('abc123');
    prisma.url.create.mockResolvedValue({
      shortUrl: 'abc123',
      longUrl: 'https://google.com',
    });

    const result = await service.shortenUrl({
      longUrl: 'https://google.com',
    } as any);

    expect(idGenerator.generateUniqueInteger).toHaveBeenCalled();
    expect(idGenerator.base62Encode).toHaveBeenCalledWith(123456);
    expect(prisma.url.create).toHaveBeenCalledWith({
      data: { longUrl: 'https://google.com', shortUrl: 'abc123' },
    });
    expect(result).toEqual({
      shortUrl: 'abc123',
      longUrl: 'https://google.com',
    });
  });

  it('throws internal server error when DB create fails', async () => {
    idGenerator.generateUniqueInteger.mockReturnValue(123456);
    idGenerator.base62Encode.mockReturnValue('abc123');
    prisma.url.create.mockRejectedValue(new Error('db down'));

    await expect(
      service.shortenUrl({ longUrl: 'https://google.com' } as any),
    ).rejects.toBeInstanceOf(HttpException);
  });
});

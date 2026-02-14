// /Users/timothyokooboh/Desktop/url-shortener/apps/analytics/src/analytics.service.spec.ts
import { HttpException } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  const prisma = {
    analytics: {
      upsert: jest.fn(),
    },
  };

  let service: AnalyticsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AnalyticsService(prisma as any);
  });

  it('upserts analytics with increment semantics', async () => {
    prisma.analytics.upsert.mockResolvedValue({
      shortUrl: 'abc123',
      clickCount: 2,
    });

    await service.saveAnalytics('abc123');

    expect(prisma.analytics.upsert).toHaveBeenCalledTimes(1);
    expect(prisma.analytics.upsert).toHaveBeenCalledWith({
      where: { shortUrl: 'abc123' },
      create: {
        shortUrl: 'abc123',
        clickCount: 1,
        lastAccessed: expect.any(Date),
      },
      update: {
        shortUrl: 'abc123',
        clickCount: { increment: 1 },
        lastAccessed: expect.any(Date),
      },
    });
  });

  it('throws internal server error when upsert fails', async () => {
    prisma.analytics.upsert.mockRejectedValue(new Error('db down'));

    await expect(service.saveAnalytics('abc123')).rejects.toBeInstanceOf(
      HttpException,
    );
  });
});

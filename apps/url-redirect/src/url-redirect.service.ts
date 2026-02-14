import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/prisma/prisma.service';
import { RedisService } from '../../../libs/redis/redis.service';

@Injectable()
export class UrlRedirectService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  normalizeUrl(url: string) {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return 'https://' + url;
    }

    return url;
  }

  async getLongUrl(url: string): Promise<string> {
    const redis = this.redisService.getClient();
    const cacheKey = `shortUrl:${url}`;

    // 1. try cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      console.log('from cache', cached);
      return cached;
    }

    // 2. fetch from DB
    const record = await this.prisma.url.findUnique({
      where: {
        shortUrl: url,
      },
    });

    if (!record) return null;

    // 3. cache record
    await redis.set(cacheKey, this.normalizeUrl(record.longUrl), 'EX', 60 * 60);

    // 4. return record
    return this.normalizeUrl(record.longUrl);
  }
}

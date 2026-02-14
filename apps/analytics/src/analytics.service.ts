import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}
  async saveAnalytics(url: string) {
    try {
      await this.prisma.analytics.upsert({
        where: {
          shortUrl: url,
        },
        create: {
          shortUrl: url,
          clickCount: 1,
          lastAccessed: new Date(),
        },
        update: {
          shortUrl: url,
          clickCount: { increment: 1 },
          lastAccessed: new Date(),
        },
      });
    } catch (err) {
      throw new HttpException(
        'unable to save analytics',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

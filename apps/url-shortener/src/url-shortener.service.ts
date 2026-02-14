import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { IdGeneratorService } from './id-generator.service';
import { UrlShortnerDto } from '../../../apps/api-gateway/src/url-shortener.dto';
import { PrismaService } from '../../../libs/prisma/prisma.service';

@Injectable()
export class UrlShortenerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly idGenerator: IdGeneratorService,
  ) {}
  async shortenUrl(data: UrlShortnerDto) {
    try {
      const shortUrl = this.idGenerator.base62Encode(
        this.idGenerator.generateUniqueInteger(),
      );

      const response = await this.prisma.url.create({
        data: {
          longUrl: data.longUrl,
          shortUrl,
        },
      });

      return response;
    } catch (err) {
      throw new HttpException(
        'failed to shorten url',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

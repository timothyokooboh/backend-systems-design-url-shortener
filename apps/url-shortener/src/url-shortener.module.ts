import { Module } from '@nestjs/common';
import { UrlShortenerController } from './url-shortener.controller';
import { UrlShortenerService } from './url-shortener.service';
import { ConfigModule } from '@nestjs/config';
import { IdGeneratorService } from './id-generator.service';
import { PrismaModule } from '../../../libs/prisma/prisma.module';

@Module({
  imports: [ConfigModule.forRoot(), PrismaModule],
  controllers: [UrlShortenerController],
  providers: [UrlShortenerService, IdGeneratorService],
})
export class AppModule {}

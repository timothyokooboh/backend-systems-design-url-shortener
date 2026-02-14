import { Module } from '@nestjs/common';
import { UrlRedirectController } from './url-redirect.controller';
import { UrlRedirectService } from './url-redirect.service';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from '../../../libs/redis/redis.module';
import { PrismaModule } from '../../../libs/prisma/prisma.module';

@Module({
  imports: [ConfigModule.forRoot(), RedisModule, PrismaModule],
  controllers: [UrlRedirectController],
  providers: [UrlRedirectService],
})
export class UrlRedirectModule {}

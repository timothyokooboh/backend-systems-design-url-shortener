import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  Post,
  Redirect,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { UrlShortnerDto } from './url-shortener.dto';
import { firstValueFrom } from 'rxjs';
import { UrlRedirectDto } from './url-redirect.dto';

@Controller('urls')
export class ApiGatewayController {
  constructor(
    @Inject('URL_SHORTENER_SERVICE') private urlShortener: ClientProxy,
    @Inject('URL_REDIRECT_SERVICE') private urlRedirect: ClientProxy,
    @Inject('URL_ANALYTICS_SERVICE') private analytics: ClientProxy,
  ) {}

  @Post('shorten')
  shortenUrl(@Body() urlShortenerDto: UrlShortnerDto): any {
    const pattern = { cmd: 'shorten-url' };
    return this.urlShortener.send(pattern, urlShortenerDto);
  }

  @Get(':url')
  @Redirect('', 302)
  async redirectToLongUrl(@Param() params: UrlRedirectDto) {
    const longUrl = await firstValueFrom(
      this.urlRedirect.send({ cmd: 'redirect-url' }, params.url),
    );

    if (!longUrl) {
      throw new HttpException('Not found', HttpStatus.NOT_FOUND);
    }

    this.analytics.emit('url-accessed', params.url);
    return { url: longUrl };
  }
}

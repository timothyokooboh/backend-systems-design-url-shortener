import { Controller } from '@nestjs/common';
import { UrlShortenerService } from './url-shortener.service';
import { MessagePattern } from '@nestjs/microservices';
import { UrlShortnerDto } from '../../../apps/api-gateway/src/url-shortener.dto';

@Controller()
export class UrlShortenerController {
  constructor(private readonly urlShortenerService: UrlShortenerService) {}

  @MessagePattern({ cmd: 'shorten-url' })
  shortenUrl(data: UrlShortnerDto) {
    return this.urlShortenerService.shortenUrl(data);
  }
}

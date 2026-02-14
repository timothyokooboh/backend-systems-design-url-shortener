import { Controller } from '@nestjs/common';
import { UrlRedirectService } from './url-redirect.service';
import { MessagePattern } from '@nestjs/microservices';

@Controller()
export class UrlRedirectController {
  constructor(private readonly urlRedirectService: UrlRedirectService) {}

  @MessagePattern({ cmd: 'redirect-url' })
  redirectUrl(url: string) {
    return this.urlRedirectService.getLongUrl(url);
  }
}

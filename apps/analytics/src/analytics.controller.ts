import { Controller } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { EventPattern } from '@nestjs/microservices';

@Controller()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @EventPattern('url-accessed')
  saveAnalyics(url: string) {
    this.analyticsService.saveAnalytics(url);
  }
}

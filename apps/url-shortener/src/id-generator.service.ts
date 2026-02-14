import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';

@Injectable()
export class IdGeneratorService {
  private sequence = 0;
  private readonly maxSequence = 9999;
  private readonly machineId: number;

  constructor(private readonly configService: ConfigService) {
    this.machineId = this.configService.get<number>('MACHINE_ID');
  }

  generateUniqueInteger(): number {
    this.sequence++;

    if (this.sequence > this.maxSequence) {
      this.sequence = 0;
    }

    const sequenceStr = this.sequence.toString().padStart(6, '0');

    const id = `${Date.now()}${this.machineId}${sequenceStr}`;
    return Number(id);
  }

  base62Encode(num: number): string {
    const chars =
      '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const base = 62;

    if (num === 0) return chars[0];

    let result = '';
    let n = num;

    while (n > 0) {
      result = chars[n % base] + result;
      n = Math.floor(n / base);
    }

    return result;
  }
}

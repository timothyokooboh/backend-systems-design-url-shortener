import { IsNotEmpty, IsUrl } from 'class-validator';
export class UrlShortnerDto {
  @IsNotEmpty()
  @IsUrl()
  longUrl: string;
}

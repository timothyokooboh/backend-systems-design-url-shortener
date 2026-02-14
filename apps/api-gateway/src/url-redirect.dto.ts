import { IsNotEmpty } from 'class-validator';

export class UrlRedirectDto {
  @IsNotEmpty()
  url: string;
}

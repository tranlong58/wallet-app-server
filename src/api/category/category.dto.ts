import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class GetCategoryResponseDto {
  id: number;
  name: string;
  kind: number;
  userId?: number | null;
  iconUrl: string;
}

export class CreateCategoryRequestDto {
  @IsNotEmpty()
  @ApiProperty({ example: 'Food & Drink' })
  name: string;

  @IsNotEmpty()
  @ApiProperty({ example: -1 })
  kind: number;
}

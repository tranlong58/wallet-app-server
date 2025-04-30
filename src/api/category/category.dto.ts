import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, Length } from 'class-validator';

export class GetCategoryResponseDto {
  id: number;
  name: string;
  kind: number;
  userId?: number | null;
  iconUrl: string;
}

export class CreateCategoryRequestDto {
  @IsNotEmpty()
  @Length(0, 50)
  @ApiProperty({ example: 'Food & Drink' })
  name: string;

  @IsNotEmpty()
  @ApiProperty({ example: -1 })
  kind: number;
}

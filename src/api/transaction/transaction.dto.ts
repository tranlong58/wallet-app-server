import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class GetTransactionResponseDto {
  id: number;
  date: Date;
  description: string;
  amount: number;
  category: {
    id: number;
    name: string;
    kind: number;
    iconUrl: string;
  };
}

export class CreateTransactionRequestDto {
  @IsNotEmpty()
  @ApiProperty({ example: '2024-07-11T10:56:34.547Z' })
  date: Date;

  @IsNotEmpty()
  @ApiProperty({ example: 'Chicken Loteria' })
  description: string;

  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  categoryId: number;

  @IsNotEmpty()
  @ApiProperty({ example: 35000 })
  amount: number;
}

export class GetBalanceResponseDto {
  amount: number;
}

export class GetFirstDateResponseDto {
  month: number;
  year: number;
}

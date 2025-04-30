import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, Length } from 'class-validator';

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
  member: {
    id: number;
    name: string;
  }[]
}

export class CreateTransactionRequestDto {
  @IsNotEmpty()
  @ApiProperty({ example: '2024-07-11T10:56:34.547Z' })
  date: Date;

  @IsOptional()
  @Length(0, 100)
  @ApiProperty({ example: 'Chicken Loteria' })
  description: string;

  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  categoryId: number;

  @IsNotEmpty()
  @ApiProperty({ example: 35000 })
  amount: number;

  @IsArray()
  @IsNotEmpty({ each: true })
  @ApiProperty({ example: [1, 2, 3] })
  memberIds: number[];
}

export class GetBalanceResponseDto {
  amount: number;
}

export class GetFirstDateResponseDto {
  month: number;
  year: number;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class GetMemberResponseDto {
  id: number;
  name: string;
}

export class CreateMemberRequestDto {
  @IsNotEmpty()
  @ApiProperty({ example: 'Long' })
  name: string;
}

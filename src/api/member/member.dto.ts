import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, Length } from 'class-validator';

export class GetMemberResponseDto {
  id: number;
  name: string;
}

export class CreateMemberRequestDto {
  @IsNotEmpty()
  @Length(0, 50)
  @ApiProperty({ example: 'Long' })
  name: string;
}

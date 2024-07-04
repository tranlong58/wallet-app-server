import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEmail } from 'class-validator';

export class LoginRequestDto {
  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({ example: 'longtran5801@gmail.com' })
  email: string;

  @IsNotEmpty()
  @ApiProperty({ example: '123123' })
  password: string;
}

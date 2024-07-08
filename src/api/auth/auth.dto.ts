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

export class LoginResponseDto {
    token: string;
    id: number;
    email: string;
    name: string;
}
  
export class RegisterRequestDto {
    @IsNotEmpty()
    @IsEmail()
    @ApiProperty({ example: 'longtran5801@gmail.com' })
    email: string;

    @IsNotEmpty()
    @ApiProperty({ example: '123123' })
    password: string;

    @IsNotEmpty()
    @ApiProperty({ example: 'Tran Long' })
    name: string;
}

export class VerifyRequestDto {
    @IsNotEmpty()
    @IsEmail()
    @ApiProperty({ example: 'longtran5801@gmail.com' })
    email: string;

    @IsNotEmpty()
    @ApiProperty({ example: '123123' })
    code: string;
}

export class ResendRequestDto {
    @IsNotEmpty()
    @IsEmail()
    @ApiProperty({ example: 'longtran5801@gmail.com' })
    email: string;
}

export class ChangePasswordRequestDto {
    @IsNotEmpty()
    @IsEmail()
    @ApiProperty({ example: 'longtran5801@gmail.com' })
    email: string;

    @IsNotEmpty()
    @ApiProperty({ example: '123123' })
    oldPassword: string;

    @IsNotEmpty()
    @ApiProperty({ example: 'abcabc' })
    newPassword: string;
}

import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as process from 'process';
import { LoginRequestDto, LoginResponseDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private jwtService: JwtService,
  ) {}

  async convertToJwtString(id: number, email: string): Promise<string> {
    const payload = {
      id: id,
      email: email,
    };

    return this.jwtService.signAsync(payload, {
      expiresIn: process.env.JWT_EXPIRE,
      secret: process.env.JWT_SECRET,
    });
  }

  async login(data: LoginRequestDto): Promise<LoginResponseDto> {
    const user = await this.prismaService.user.findUnique({
      where: { email: data.email },
    });

    if (!user || data.password !== user.password) {
      throw new BadRequestException('Incorrect email or password');
    }

    return {
      token: await this.convertToJwtString(user.id, user.email),
      id: user.id,
      email: user.email,
    };
  }
}

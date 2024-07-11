import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../mail/mail.service';
import { JwtService } from '@nestjs/jwt';
import * as process from 'process';
import * as bcrypt from 'bcrypt';
import {
  ChangePasswordRequestDto,
  LoginRequestDto,
  LoginResponseDto,
  RegisterRequestDto,
  ResendRequestDto,
  VerifyRequestDto,
} from './auth.dto';
import * as dayjs from 'dayjs';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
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

    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      throw new BadRequestException('Incorrect email or password');
    }

    if (!user.isVerified) {
      throw new BadRequestException('Email has not been verified');
    }

    return {
      token: await this.convertToJwtString(user.id, user.email),
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }

  async register(data: RegisterRequestDto): Promise<void> {
    const user = await this.prismaService.user.findUnique({
      where: { email: data.email },
    });

    if (user) {
      throw new BadRequestException('Email already exists');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(data.password, salt);

    const newUser = await this.prismaService.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        isVerified: false,
      },
      select: {
        id: true,
      },
    });

    const code = Math.random().toString(36).substring(2, 8);

    await this.prismaService.code.create({
      data: {
        code,
        expiredAt: dayjs()
          .add(parseInt(process.env.CODE_EXPIRE, 10), 'minute')
          .toDate(),
        userId: newUser.id,
      },
    });

    await this.mailService.sendMail(
      `${data.email}`,
      'Verify email',
      `Your verify code is ${code}.\nThe code will expire after ${process.env.CODE_EXPIRE} minutes.`,
    );
  }

  async verify(data: VerifyRequestDto): Promise<void> {
    const user = await this.prismaService.user.findUnique({
      where: { email: data.email },
      select: {
        id: true,
        isVerified: true,
        code: true,
      },
    });

    if (!user) {
      throw new BadRequestException('Incorrect email');
    }

    if (user.isVerified) {
      throw new BadRequestException('Email has been verified');
    }

    if (user.code.code !== data.code) {
      throw new BadRequestException('Incorrect verify code');
    }

    if (dayjs().isAfter(user.code.expiredAt)) {
      throw new BadRequestException('Verify code expired');
    }

    await this.prismaService.user.update({
      where: { email: data.email },
      data: {
        isVerified: true,
      },
    });

    await this.prismaService.code.delete({
      where: { userId: user.id },
    });

    await this.prismaService.balance.create({
      data: {
        userId: user.id,
        amount: 0,
      },
    });
  }

  async resend(data: ResendRequestDto): Promise<void> {
    const user = await this.prismaService.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new BadRequestException('Incorrect email');
    }

    if (user.isVerified) {
      throw new BadRequestException('Email has been verified');
    }

    const code = Math.random().toString(36).substring(2, 8);

    await this.prismaService.code.update({
      where: { userId: user.id },
      data: {
        code,
        expiredAt: dayjs()
          .add(parseInt(process.env.CODE_EXPIRE, 10), 'minute')
          .toDate(),
      },
    });

    await this.mailService.sendMail(
      `${data.email}`,
      'Verify email',
      `Your verify code is ${code}.\nThe code will expire after ${process.env.CODE_EXPIRE} minutes.`,
    );
  }

  async changePassword(data: ChangePasswordRequestDto): Promise<void> {
    const user = await this.prismaService.user.findUnique({
      where: { email: data.email },
    });

    if (!user || !(await bcrypt.compare(data.oldPassword, user.password))) {
      throw new BadRequestException('Incorrect email or password');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(data.newPassword, salt);

    await this.prismaService.user.update({
      where: { email: data.email },
      data: {
        password: hashedPassword,
      },
    });
  }

  async resetPassword(data: ResendRequestDto): Promise<void> {
    const user = await this.prismaService.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new BadRequestException('Incorrect email');
    }

    const newPassword = Math.random().toString(36).substring(2, 10);

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await this.prismaService.user.update({
      where: { email: data.email },
      data: {
        password: hashedPassword,
      },
    });

    await this.mailService.sendMail(
      `${data.email}`,
      'Reset password',
      `Your new password is ${newPassword}.`,
    );
  }
}

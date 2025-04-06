import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  GetMemberResponseDto,
  CreateMemberRequestDto,
} from './member.dto';

@Injectable()
export class MemberService {
  constructor(private prismaService: PrismaService) {}

  async get(userId: number): Promise<GetMemberResponseDto[]> {
    const member = await this.prismaService.member.findMany({
      where: { userId: userId },
      select: { id: true, name: true },
      orderBy: { id: 'asc' },
    });

    return member;
  }

  async create(userId: number, data: CreateMemberRequestDto): Promise<void> {
    const member = await this.prismaService.member.findFirst({
      where: {
        name: data.name,
        userId: userId,
      },
    });

    if (member) {
      throw new BadRequestException('Member already exists');
    }

    await this.prismaService.member.create({
      data: {
        name: data.name,
        userId: userId,
      },
    });
  }

  async update(
    userId: number,
    memberId: number,
    data: CreateMemberRequestDto,
  ): Promise<void> {
    const member = await this.prismaService.member.findUnique({
      where: { id: memberId, userId: userId },
    });

    if (!member) {
      throw new BadRequestException('Wrong member');
    }

    const isExist = await this.prismaService.member.findFirst({
      where: {
        name: data.name,
        userId: userId,
      },
    });

    if (isExist) {
      throw new BadRequestException('Member already exists');
    }

    await this.prismaService.member.update({
      where: { id: memberId },
      data: {
        name: data.name,
      },
    });
  }

  async delete(userId: number, memberId: number): Promise<void> {
    const member = await this.prismaService.member.findUnique({
      where: { id: memberId, userId: userId },
    });

    if (!member) {
      throw new BadRequestException('Wrong member');
    }

    await this.prismaService.member.delete({
      where: { id: memberId },
    });
  }

}

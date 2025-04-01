import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  GetCategoryResponseDto,
  CreateCategoryRequestDto,
} from './category.dto';

@Injectable()
export class CategoryService {
  constructor(private prismaService: PrismaService) {}

  async get(userId: number): Promise<GetCategoryResponseDto[]> {
    const category = await this.prismaService.category.findMany({
      where: {
        OR: [{ userId: null }, { userId: userId }],
      },
      select: { id: true, name: true, kind: true, userId: true, iconUrl: true },
      orderBy: [{ kind: 'asc' }, { userId: 'desc' }, { name: 'asc' }],
    });

    return category;
  }

  async create(userId: number, data: CreateCategoryRequestDto): Promise<void> {
    const category = await this.prismaService.category.findFirst({
      where: {
        name: data.name,
        kind: data.kind,
        OR: [{ userId: null }, { userId: userId }],
      },
    });

    if (category) {
      throw new BadRequestException('Category already exists');
    }

    if ([-1, 1].includes(data.kind) === false) {
      throw new BadRequestException('Wrong kind');
    }

    await this.prismaService.category.create({
      data: {
        name: data.name,
        kind: data.kind,
        userId: userId,
      },
    });
  }

  async update(
    userId: number,
    categoryId: number,
    data: CreateCategoryRequestDto,
  ): Promise<void> {
    const category = await this.prismaService.category.findUnique({
      where: { id: categoryId, userId: userId },
    });

    if (!category) {
      throw new BadRequestException('Wrong category');
    }

    if ([-1, 1].includes(data.kind) === false) {
      throw new BadRequestException('Wrong kind');
    }

    const isExist = await this.prismaService.category.findFirst({
      where: {
        name: data.name,
        kind: data.kind,
        OR: [{ userId: null }, { userId: userId }],
      },
    });

    if (isExist) {
      throw new BadRequestException('Category already exists');
    }

    //update balance
    if (category.kind !== data.kind) {
      const currentBalance = await this.prismaService.balance.findUnique({
        where: { userId: userId },
        select: { amount: true },
      });

      const transaction = await this.prismaService.transaction.findMany({
        where: { categoryId: categoryId },
      });

      let totalAmount = 0;

      transaction.forEach((item) => {
        totalAmount += item.amount;
      });

      const newBalance =
        currentBalance.amount - 2 * totalAmount * category.kind;

      await this.prismaService.balance.update({
        where: { userId: userId },
        data: {
          amount: newBalance,
        },
      });
    }

    await this.prismaService.category.update({
      where: { id: categoryId },
      data: {
        name: data.name,
        kind: data.kind,
      },
    });
  }

  async delete(userId: number, categoryId: number): Promise<void> {
    const category = await this.prismaService.category.findUnique({
      where: { id: categoryId, userId: userId },
    });

    if (!category) {
      throw new BadRequestException('Wrong category');
    }

    //update balance
    const currentBalance = await this.prismaService.balance.findUnique({
      where: { userId: userId },
      select: { amount: true },
    });

    const transaction = await this.prismaService.transaction.findMany({
      where: { categoryId: categoryId },
    });

    let totalAmount = 0;

    transaction.forEach((item) => {
      totalAmount += item.amount;
    });

    const newBalance = currentBalance.amount - totalAmount * category.kind;

    await this.prismaService.balance.update({
      where: { userId: userId },
      data: {
        amount: newBalance,
      },
    });

    //delete transaction
    await this.prismaService.transaction.deleteMany({
      where: { categoryId: categoryId },
    });

    await this.prismaService.category.delete({
      where: { id: categoryId },
    });
  }

  async getKindLiability(): Promise<GetCategoryResponseDto[]> {
    const category = await this.prismaService.category.findMany({
      where: {
        OR: [{ name: "Loan" }, { name: "Debt" }],
      },
      select: { id: true, name: true, kind: true, userId: true, iconUrl: true },
      orderBy: [{ name: 'desc' }],
    });

    return category;
  }

  async getKindProperty(): Promise<GetCategoryResponseDto[]> {
    const category = await this.prismaService.category.findMany({
      where: {
        OR: [{ name: "Bank" }, { name: "Investment" }, { name: "Storage" }],
      },
      select: { id: true, name: true, kind: true, userId: true, iconUrl: true },
      orderBy: [{ name: 'asc' }],
    });

    return category;
  }
}

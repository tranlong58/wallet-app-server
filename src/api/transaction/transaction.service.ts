import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  GetTransactionResponseDto,
  CreateTransactionRequestDto,
  GetBalanceResponseDto,
  GetFirstDateResponseDto,
} from './transaction.dto';

@Injectable()
export class TransactionService {
  constructor(private prismaService: PrismaService) {}

  async get(
    userId: number,
    month: number,
    year: number,
  ): Promise<GetTransactionResponseDto[]> {
    const startDate = new Date(
      `${year}-${month.toString().padStart(2, '0')}-01T00:00:00Z`,
    );
    startDate.setHours(startDate.getHours() - 7);

    const endDate =
      month < 12
        ? new Date(
            `${year}-${(month + 1).toString().padStart(2, '0')}-01T00:00:00Z`,
          )
        : new Date(`${year + 1}-01-01T00:00:00Z`);
    endDate.setHours(endDate.getHours() - 7);

    const transaction = await this.prismaService.transaction.findMany({
      where: {
        userId: userId,
        AND: [{ date: { gte: startDate } }, { date: { lt: endDate } }],
      },
      select: {
        id: true,
        date: true,
        description: true,
        amount: true,
        category: {
          select: {
            id: true,
            name: true,
            kind: true,
            userId: true,
            iconUrl: true,
          },
        },
        member: {
          select: {
            id: true,
            name: true,
          },
          orderBy: {
            id: 'asc',
          },
        }
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });

    return transaction;
  }

  async create(
    userId: number,
    data: CreateTransactionRequestDto,
  ): Promise<void> {
    const category = await this.prismaService.category.findFirst({
      where: {
        id: data.categoryId,
        OR: [{ userId: null }, { userId: userId }],
      },
    });

    if (!category) {
      throw new BadRequestException('Wrong category');
    }

    const members = await this.prismaService.member.findMany({
      where: {
        id: {
          in: data.memberIds,
        },
      },
    });

    if (members.length != data.memberIds.length) {
      throw new BadRequestException('Wrong member');
    }

    //update balance
    const currentBalance = await this.prismaService.balance.findUnique({
      where: { userId: userId },
      select: { amount: true },
    });

    const newBalance = currentBalance.amount + category.kind * data.amount;

    await this.prismaService.balance.update({
      where: { userId: userId },
      data: {
        amount: newBalance,
      },
    });

    await this.prismaService.transaction.create({
      data: {
        date: data.date,
        description: data.description,
        amount: data.amount,
        categoryId: data.categoryId,
        userId: userId,
        member: {
          connect: data.memberIds.map((id) => ({ id })),
        },
      },
    });
  }

  async update(
    userId: number,
    transactionId: number,
    data: CreateTransactionRequestDto,
  ): Promise<void> {
    const transaction = await this.prismaService.transaction.findUnique({
      where: { id: transactionId, userId: userId },
      select: { amount: true, category: true },
    });

    if (!transaction) {
      throw new BadRequestException('Wrong transaction');
    }

    const newCategory = await this.prismaService.category.findFirst({
      where: {
        id: data.categoryId,
        OR: [{ userId: null }, { userId: userId }],
      },
    });

    if (!newCategory) {
      throw new BadRequestException('Wrong category');
    }

    const newMembers = await this.prismaService.member.findMany({
      where: {
        id: {
          in: data.memberIds,
        },
      },
    });

    if (newMembers.length != data.memberIds.length) {
      throw new BadRequestException('Wrong member');
    }

    //update balance
    const currentBalance = await this.prismaService.balance.findUnique({
      where: { userId: userId },
      select: { amount: true },
    });

    const newBalance =
      currentBalance.amount -
      transaction.amount * transaction.category.kind +
      data.amount * newCategory.kind;

    await this.prismaService.balance.update({
      where: { userId: userId },
      data: {
        amount: newBalance,
      },
    });

    await this.prismaService.transaction.update({
      where: { id: transactionId },
      data: {
        date: data.date,
        description: data.description,
        amount: data.amount,
        categoryId: data.categoryId,
        member: {
          set: data.memberIds.map((id) => ({ id })),
        },
      },
    });
  }

  async delete(userId: number, transactionId: number): Promise<void> {
    const transaction = await this.prismaService.transaction.findUnique({
      where: { id: transactionId, userId: userId },
      select: { amount: true, category: true },
    });

    if (!transaction) {
      throw new BadRequestException('Wrong transaction');
    }

    //update balance
    const currentBalance = await this.prismaService.balance.findUnique({
      where: { userId: userId },
      select: { amount: true },
    });

    const newBalance =
      currentBalance.amount - transaction.amount * transaction.category.kind;

    await this.prismaService.balance.update({
      where: { userId: userId },
      data: {
        amount: newBalance,
      },
    });

    await this.prismaService.transaction.delete({
      where: { id: transactionId },
    });
  }

  async getBalance(userId: number): Promise<GetBalanceResponseDto> {
    const balance = await this.prismaService.balance.findUnique({
      where: { userId: userId },
      select: { amount: true },
    });

    return balance;
  }

  async getFirstDate(userId: number): Promise<GetFirstDateResponseDto> {
    const transaction = await this.prismaService.transaction.findFirst({
      where: { userId },
      orderBy: { date: 'asc' },
      select: { date: true },
    });

    const firstDate = transaction?.date ?? new Date();

    return {
      month: firstDate.getMonth() + 1,
      year: firstDate.getFullYear(),
    };
  }

  async getLoan(userId: number): Promise<GetTransactionResponseDto[]> {
    const transaction = await this.prismaService.transaction.findMany({
      where: {
        userId: userId,
        category: {
          name: "Loan"
        }
      },
      select: {
        id: true,
        date: true,
        description: true,
        amount: true,
        category: {
          select: {
            id: true,
            name: true,
            kind: true,
            userId: true,
            iconUrl: true,
          },
        },
        member: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });

    return transaction;
  }

  async getDebt(userId: number): Promise<GetTransactionResponseDto[]> {
    const transaction = await this.prismaService.transaction.findMany({
      where: {
        userId: userId,
        category: {
          name: "Debt"
        }
      },
      select: {
        id: true,
        date: true,
        description: true,
        amount: true,
        category: {
          select: {
            id: true,
            name: true,
            kind: true,
            userId: true,
            iconUrl: true,
          },
        },
        member: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });

    return transaction;
  }

  async getProperty(userId: number): Promise<GetTransactionResponseDto[]> {
    const transaction = await this.prismaService.transaction.findMany({
      where: {
        userId: userId,
        category: {
          OR: [{ name: "Bank" }, { name: "Investment" }, { name: "Storage" }],
        }
      },
      select: {
        id: true,
        date: true,
        description: true,
        amount: true,
        category: {
          select: {
            id: true,
            name: true,
            kind: true,
            userId: true,
            iconUrl: true,
          },
        },
        member: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      orderBy: [
        { category: { name: 'asc' } },
        { date: 'desc' },
        { createdAt: 'desc' }
      ],
    });

    return transaction;
  }

  async getBySearch(
    userId: number,
    categoryIdList: number[],
    startMonth: number,
    startYear: number,
    endMonth: number,
    endYear: number,
  ): Promise<GetTransactionResponseDto[]> {
    const startDate = new Date(
      `${startYear}-${startMonth.toString().padStart(2, '0')}-01T00:00:00Z`,
    );
    startDate.setHours(startDate.getHours() - 7);

    const endDate =
      endMonth < 12
        ? new Date(
          `${endYear}-${(endMonth + 1).toString().padStart(2, '0')}-01T00:00:00Z`,
        )
        : new Date(`${endYear + 1}-01-01T00:00:00Z`);
    endDate.setHours(endDate.getHours() - 7);

    //validate start time before end time
    if (startDate.getTime() >= endDate.getTime()) {
      throw new BadRequestException("Start time must be before End time");
    }

    const transaction = await this.prismaService.transaction.findMany({
      where: {
        userId: userId,
        categoryId: { in: categoryIdList },
        AND: [{ date: { gte: startDate } }, { date: { lt: endDate } }],
      },
      select: {
        id: true,
        date: true,
        description: true,
        amount: true,
        category: {
          select: {
            id: true,
            name: true,
            kind: true,
            userId: true,
            iconUrl: true,
          },
        },
        member: {
          select: {
            id: true,
            name: true,
          },
          orderBy: {
            id: 'asc',
          },
        }
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });

    return transaction;
  }

}

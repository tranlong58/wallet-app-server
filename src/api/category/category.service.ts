import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GetCategoryResponseDto, CreateCategoryRequestDto } from './category.dto';

@Injectable()
export class CategoryService {
  constructor(private prismaService: PrismaService) {}

  async get(userId: number): Promise<GetCategoryResponseDto[]> {
    const category = await this.prismaService.category.findMany({
      where: {
        OR: [
          { userId: null },
          { userId: userId },
        ],
      },
      select: { id: true, name: true, kind: true },
    });

    return category;
  }

  async create(userId: number, data: CreateCategoryRequestDto): Promise<void> {
    const category = await this.prismaService.category.findFirst({
      where: { 
        name: data.name, 
        kind: data.kind,
        OR: [
          { userId: null },
          { userId: userId },
        ],
      },
    });

    if (category) {
      throw new BadRequestException('Category already exists');
    }

    if([-1, 1].includes(data.kind) === false) {
      throw new BadRequestException('Wrong kind');
    }

    await this.prismaService.category.create({
      data: {
        name: data.name,
        kind: data.kind,
        userId: userId,
      }
    });
  }

  async update(userId: number, categoryId: number, data: CreateCategoryRequestDto): Promise<void> {
    const category = await this.prismaService.category.findUnique({
      where: { id: categoryId, userId: userId, },
    });

    if (!category) {
      throw new BadRequestException('Wrong category');
    }

    if([-1, 1].includes(data.kind) === false) {
      throw new BadRequestException('Wrong kind');
    }

    const isExist = await this.prismaService.category.findFirst({
      where: { 
        name: data.name, 
        kind: data.kind,
        OR: [
          { userId: null },
          { userId: userId },
        ],
      },
    });

    if (isExist) {
      throw new BadRequestException('Category already exists');
    }

    await this.prismaService.category.update({
      where: { id: categoryId },
      data: {
        name: data.name,
        kind: data.kind,
      }
    });
  }

  async delete(userId: number, categoryId: number): Promise<void> {
    const category = await this.prismaService.category.findUnique({
      where: { id: categoryId, userId: userId, },
    });

    if (!category) {
      throw new BadRequestException('Wrong category');
    }

    await this.prismaService.category.delete({
      where: { id: categoryId },
    });
  }
}

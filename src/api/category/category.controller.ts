import {
  Controller,
  UseGuards,
  Body,
  Req,
  Param,
  Post,
  Get,
  Patch,
  Delete,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { CategoryService } from './category.service';
import { CreateCategoryRequestDto } from './category.dto';

@Controller('category')
@ApiTags('Category')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class CategoryController {
  constructor(private categoryService: CategoryService) {}

  @Get('')
  @ApiOperation({ summary: 'Get category' })
  async get(@Req() request: Request) {
    const data = await this.categoryService.get(request['user'].id);
    return { data, message: 'Success' };
  }

  @Post('')
  @ApiOperation({ summary: 'Create category' })
  async create(
    @Req() request: Request,
    @Body() body: CreateCategoryRequestDto,
  ) {
    await this.categoryService.create(request['user'].id, body);
    return { message: 'Success' };
  }

  @Patch('/:id')
  @ApiOperation({ summary: 'Update category' })
  async update(
    @Req() request: Request,
    @Param('id') categoryId: string,
    @Body() body: CreateCategoryRequestDto,
  ) {
    await this.categoryService.update(request['user'].id, +categoryId, body);
    return { message: 'Success' };
  }

  @Delete('/:id')
  @ApiOperation({ summary: 'Delete category' })
  async delete(@Req() request: Request, @Param('id') categoryId: string) {
    await this.categoryService.delete(request['user'].id, +categoryId);
    return { message: 'Success' };
  }

  @Get('/liability')
  @ApiOperation({ summary: 'Get kind liability' })
  async getKindLiability() {
    const data = await this.categoryService.getKindLiability();
    return { data, message: 'Success' };
  }

  @Get('/property')
  @ApiOperation({ summary: 'Get kind property' })
  async getKindProperty() {
    const data = await this.categoryService.getKindProperty();
    return { data, message: 'Success' };
  }
}

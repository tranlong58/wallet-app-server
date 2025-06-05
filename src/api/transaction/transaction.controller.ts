import {
  Controller,
  UseGuards,
  Body,
  Req,
  Param,
  Query,
  Post,
  Get,
  Patch,
  Delete,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/auth.guard';
import { TransactionService } from './transaction.service';
import { CreateTransactionRequestDto } from './transaction.dto';

@Controller('transaction')
@ApiTags('Transaction')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class TransactionController {
  constructor(private transactionService: TransactionService) {}

  @Get('')
  @ApiOperation({ summary: 'Get transaction' })
  async get(
    @Req() request: Request,
    @Query('month') month: string,
    @Query('year') year: string,
  ) {
    const data = await this.transactionService.get(
      request['user'].id,
      +month,
      +year,
    );

    return { data, message: 'Success' };
  }

  @Post('')
  @ApiOperation({ summary: 'Create transaction' })
  async create(
    @Req() request: Request,
    @Body() body: CreateTransactionRequestDto,
  ) {
    await this.transactionService.create(request['user'].id, body);
    return { message: 'Success' };
  }

  @Patch('/:id')
  @ApiOperation({ summary: 'Update transaction' })
  async update(
    @Req() request: Request,
    @Param('id') transactionId: string,
    @Body() body: CreateTransactionRequestDto,
  ) {
    await this.transactionService.update(
      request['user'].id,
      +transactionId,
      body,
    );
    return { message: 'Success' };
  }

  @Delete('/:id')
  @ApiOperation({ summary: 'Delete transaction' })
  async delete(@Req() request: Request, @Param('id') transactionId: string) {
    await this.transactionService.delete(request['user'].id, +transactionId);
    return { message: 'Success' };
  }

  @Get('/balance')
  @ApiOperation({ summary: 'Get balance' })
  async getBalance(@Req() request: Request) {
    const data = await this.transactionService.getBalance(request['user'].id);
    return { data, message: 'Success' };
  }

  @Get('/first')
  @ApiOperation({ summary: 'Get first date' })
  async getFistDate(@Req() request: Request) {
    const data = await this.transactionService.getFirstDate(request['user'].id);
    return { data, message: 'Success' };
  }

  @Get('/loan')
  @ApiOperation({ summary: 'Get loan'})
  async getLoan(@Req() request: Request) {
    const data = await this.transactionService.getLoan(request['user'].id);
    return { data, message: 'Success'}
  }

  @Get('/debt')
  @ApiOperation({ summary: 'Get debt'})
  async getDebt(@Req() request: Request) {
    const data = await this.transactionService.getDebt(request['user'].id);
    return { data, message: 'Success'}
  }

  @Get('/property')
  @ApiOperation({ summary: 'Get property'})
  async getProperty(@Req() request: Request) {
    const data = await this.transactionService.getProperty(request['user'].id);
    return { data, message: 'Success'}
  }

  @Get('search')
  @ApiOperation({ summary: 'Get transaction with search' })
  async getBySearch(
    @Req() request: Request,
    @Query('categoryIds') categoryIds: string,
    @Query('startMonth') startMonth: string,
    @Query('startYear') startYear: string,
    @Query('endMonth') endMonth: string,
    @Query('endYear') endYear: string,
  ) {
    const categoryIdList: number[] = categoryIds.split(',').map((id) => +id);
    const data = await this.transactionService.getBySearch(
      request['user'].id,
      categoryIdList,
      +startMonth,
      +startYear,
      +endMonth,
      +endYear
    );

    return { data, message: 'Success' };
  }
}

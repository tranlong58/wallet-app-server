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
import { MemberService } from './member.service';
import { CreateMemberRequestDto } from './member.dto';

@Controller('member')
@ApiTags('Member')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class MemberController {
  constructor(private memberService: MemberService) {}

  @Get('')
  @ApiOperation({ summary: 'Get member' })
  async get(@Req() request: Request) {
    const data = await this.memberService.get(request['user'].id);
    return { data, message: 'Success' };
  }

  @Post('')
  @ApiOperation({ summary: 'Create member' })
  async create(
    @Req() request: Request,
    @Body() body: CreateMemberRequestDto,
  ) {
    await this.memberService.create(request['user'].id, body);
    return { message: 'Success' };
  }

  @Patch('/:id')
  @ApiOperation({ summary: 'Update member' })
  async update(
    @Req() request: Request,
    @Param('id') memberId: string,
    @Body() body: CreateMemberRequestDto,
  ) {
    await this.memberService.update(request['user'].id, +memberId, body);
    return { message: 'Success' };
  }

  @Delete('/:id')
  @ApiOperation({ summary: 'Delete member' })
  async delete(@Req() request: Request, @Param('id') memberId: string) {
    await this.memberService.delete(request['user'].id, +memberId);
    return { message: 'Success' };
  }
}

import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { MemberService } from './member.service';
import { MemberController } from './member.controller';

@Module({
  imports: [PrismaModule, JwtModule],
  controllers: [MemberController],
  providers: [MemberService],
})
export class MemberModule {}
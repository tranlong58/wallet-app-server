import { Module } from "@nestjs/common";
import { PrismaModule } from "../../prisma/prisma.module";
import { JwtModule } from "@nestjs/jwt";
import { TransactionController } from "./transaction.controller";
import { TransactionService } from "./transaction.service";

@Module({
  imports: [PrismaModule, JwtModule],
  controllers: [TransactionController],
  providers: [TransactionService],
})
export class TransactionModule {}

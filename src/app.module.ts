import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./prisma/prisma.module";
import { MailModule } from "./mail/mail.module";
import { JwtModule } from "@nestjs/jwt";
import { AuthModule } from "./api/auth/auth.module";
import { CategoryModule } from "./api/category/category.module";
import { TransactionModule } from "./api/transaction/transaction.module";
import { MemberModule } from './api/member/member.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: [".env"],
    }),
    PrismaModule,
    JwtModule,
    MailModule,
    AuthModule,
    CategoryModule,
    TransactionModule,
    MemberModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

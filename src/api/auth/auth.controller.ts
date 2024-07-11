import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import {
  ChangePasswordRequestDto,
  LoginRequestDto,
  RegisterRequestDto,
  ResendRequestDto,
  VerifyRequestDto,
} from './auth.dto';

@Controller('auth')
@ApiTags('Auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login' })
  async login(@Body() body: LoginRequestDto) {
    const data = await this.authService.login(body);
    return { data, message: 'Success' };
  }

  @Post('register')
  @ApiOperation({ summary: 'Register' })
  async register(@Body() body: RegisterRequestDto) {
    await this.authService.register(body);
    return { message: 'Success' };
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify' })
  async verify(@Body() body: VerifyRequestDto) {
    await this.authService.verify(body);
    return { message: 'Success' };
  }

  @Post('resend')
  @ApiOperation({ summary: 'Resend' })
  async resend(@Body() body: ResendRequestDto) {
    await this.authService.resend(body);
    return { message: 'Success' };
  }

  @Post('password/change')
  @ApiOperation({ summary: 'Change password' })
  async changePassword(@Body() body: ChangePasswordRequestDto) {
    await this.authService.changePassword(body);
    return { message: 'Success' };
  }

  @Post('password/reset')
  @ApiOperation({ summary: 'Reset password' })
  async resetPassword(@Body() body: ResendRequestDto) {
    await this.authService.resetPassword(body);
    return { message: 'Success' };
  }
}

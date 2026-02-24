import { Controller, Post, Body, UseGuards, Request, HttpCode } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(
    @Body() body: { email: string; password: string; firstName: string; lastName: string; tenantId: string },
  ) {
    return this.authService.register(body.email, body.password, body.firstName, body.lastName, body.tenantId);
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: { email: string; password: string; tenantId?: string }) {
    return this.authService.login(body.email, body.password, body.tenantId);
  }

  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(200)
  async refresh(@Request() req: ExpressRequest) {
    return this.authService.refreshToken((req as any).user.sub);
  }

  @Post('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async profile(@Request() req: ExpressRequest) {
    return (req as any).user;
  }
}

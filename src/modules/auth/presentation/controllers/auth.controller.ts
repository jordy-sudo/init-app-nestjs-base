import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthTokensDto } from '../../application/dtos/auth-tokens.dto';
import { LoginUserUseCase } from '../../application/use-cases/login-user.usecase';
import { LogoutUseCase } from '../../application/use-cases/logout.usecase';
import { RefreshTokenUseCase } from '../../application/use-cases/refresh-token.usecase';
import { LoginDto } from '../dtos/login.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RefreshTokenGuard } from '../guards/refresh-token.guard';

@ApiTags('auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(
    private readonly loginUser: LoginUserUseCase,
    private readonly refreshToken: RefreshTokenUseCase,
    private readonly logoutUser: LogoutUseCase,
  ) {}

  @Post('login')
  @ApiOkResponse({ type: AuthTokensDto })
  async login(@Body() dto: LoginDto): Promise<{ data: AuthTokensDto }> {
    const tokens = await this.loginUser.execute(dto);
    return { data: tokens };
  }

  @Post('refresh')
  @UseGuards(RefreshTokenGuard)
  @ApiOkResponse({ type: AuthTokensDto })
  async refresh(
    @Body() _dto: RefreshTokenDto,
    @Req() request: { user: { userId: string; refreshToken: string } },
  ): Promise<{ data: AuthTokensDto }> {
    const tokens = await this.refreshToken.execute({
      userId: request.user.userId,
      refreshToken: request.user.refreshToken,
    });
    return { data: tokens };
  }

  @Post('logout')
  @UseGuards(RefreshTokenGuard)
  async logout(
    @Body() _dto: RefreshTokenDto,
    @Req() request: { user: { userId: string; refreshToken: string } },
  ): Promise<{ message: string }> {
    await this.logoutUser.execute({
      userId: request.user.userId,
      refreshToken: request.user.refreshToken,
    });
    return { message: 'Logged out' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async me(@Req() request: { user: { userId: string } }): Promise<{ data: { userId: string } }> {
    return { data: { userId: request.user.userId } };
  }
}

import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import { Env } from '../../../config/env.validation';
import { parseDurationToMs } from '../../../common/utils/duration';
import { UserRepository, USER_REPOSITORY } from '../../../users/application/ports/user.repository';
import {
  REFRESH_TOKEN_REPOSITORY,
  RefreshTokenRepository,
} from '../ports/refresh-token.repository';

export interface RefreshTokenCommand {
  userId: string;
  refreshToken: string;
}

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<Env>,
  ) {}

  async execute(command: RefreshTokenCommand): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.users.findById(command.userId);
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = createHash('sha256').update(command.refreshToken).digest('hex');
    const stored = await this.refreshTokens.findValidToken(command.userId, tokenHash);
    if (!stored) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.refreshTokens.revokeToken(stored.id);

    const refreshSecret = this.configService.get('JWT_REFRESH_SECRET', {
      infer: true,
    });
    const refreshExpiresIn = this.configService.get('JWT_REFRESH_EXPIRES_IN', {
      infer: true,
    });
    const newRefreshToken = await this.jwtService.signAsync(
      { sub: user.id },
      { secret: refreshSecret, expiresIn: refreshExpiresIn },
    );
    const newTokenHash = createHash('sha256').update(newRefreshToken).digest('hex');
    const expiresAt = new Date(
      Date.now() + parseDurationToMs(refreshExpiresIn),
    );
    await this.refreshTokens.create({
      userId: user.id,
      tokenHash: newTokenHash,
      expiresAt,
    });

    const accessToken = await this.jwtService.signAsync({ sub: user.id });

    return { accessToken, refreshToken: newRefreshToken };
  }
}

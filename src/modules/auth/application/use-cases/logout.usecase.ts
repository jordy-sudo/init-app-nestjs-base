import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import {
  REFRESH_TOKEN_REPOSITORY,
  RefreshTokenRepository,
} from '../ports/refresh-token.repository';

export interface LogoutCommand {
  userId: string;
  refreshToken: string;
}

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  async execute(command: LogoutCommand): Promise<void> {
    const tokenHash = createHash('sha256').update(command.refreshToken).digest('hex');
    const stored = await this.refreshTokens.findValidToken(command.userId, tokenHash);
    if (stored) {
      await this.refreshTokens.revokeToken(stored.id);
    }
  }
}

import { ConflictException, Inject, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { User } from '../../domain/entities/user.entity';
import { USER_REPOSITORY, UserRepository } from '../ports/user.repository';

export interface CreateUserCommand {
  email: string;
  name?: string | null;
  password: string;
}

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
  ) {}

  async execute(command: CreateUserCommand): Promise<User> {
    const existing = await this.users.findByEmail(command.email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await argon2.hash(command.password, {
      type: argon2.argon2id,
    });

    return this.users.create({
      email: command.email,
      name: command.name ?? null,
      passwordHash,
    });
  }
}

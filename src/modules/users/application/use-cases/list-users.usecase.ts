import { Inject, Injectable } from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { ListUsersParams, USER_REPOSITORY, UserRepository } from '../ports/user.repository';

@Injectable()
export class ListUsersUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
  ) {}

  async execute(params: ListUsersParams): Promise<{ data: User[]; total: number }> {
    return this.users.list(params);
  }
}

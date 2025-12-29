import { User } from '../../domain/entities/user.entity';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface CreateUserInput {
  email: string;
  name?: string | null;
  passwordHash: string;
}

export interface ListUsersParams {
  limit: number;
  offset: number;
}

export interface UserRepository {
  create(data: CreateUserInput): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  list(params: ListUsersParams): Promise<{ data: User[]; total: number }>;
}

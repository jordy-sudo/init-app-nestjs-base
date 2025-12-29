import { CreateUserUseCase } from './create-user.usecase';
import { UserRepository } from '../ports/user.repository';
import { User } from '../../domain/entities/user.entity';

class InMemoryUserRepository implements UserRepository {
  private users: User[] = [];

  async create(data: { email: string; name?: string | null; passwordHash: string }): Promise<User> {
    const user = new User(
      `user-${this.users.length + 1}`,
      data.email,
      data.name ?? null,
      data.passwordHash,
      new Date(),
      new Date(),
    );
    this.users.push(user);
    return user;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find((user) => user.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async list(params: { limit: number; offset: number }): Promise<{ data: User[]; total: number }> {
    const data = this.users.slice(params.offset, params.offset + params.limit);
    return { data, total: this.users.length };
  }
}

describe('CreateUserUseCase', () => {
  it('creates a user with hashed password', async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCase(repository);

    const user = await useCase.execute({
      email: 'unit@example.com',
      password: 'StrongPass123!',
      name: 'Unit User',
    });

    expect(user.email).toBe('unit@example.com');
    expect(user.passwordHash).not.toBe('StrongPass123!');
  });
});

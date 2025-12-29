import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/prisma/prisma.service';
import { User } from '../../domain/entities/user.entity';
import {
  CreateUserInput,
  ListUsersParams,
  UserRepository,
} from '../../application/ports/user.repository';

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserInput): Promise<User> {
    const created = await this.prisma.user.create({ data });
    return new User(
      created.id,
      created.email,
      created.name,
      created.passwordHash,
      created.createdAt,
      created.updatedAt,
    );
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return new User(
      user.id,
      user.email,
      user.name,
      user.passwordHash,
      user.createdAt,
      user.updatedAt,
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return null;
    return new User(
      user.id,
      user.email,
      user.name,
      user.passwordHash,
      user.createdAt,
      user.updatedAt,
    );
  }

  async list(
    params: ListUsersParams,
  ): Promise<{ data: User[]; total: number }> {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        take: params.limit,
        skip: params.offset,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);

    return {
      data: data.map(
        (user) =>
          new User(
            user.id,
            user.email,
            user.name,
            user.passwordHash,
            user.createdAt,
            user.updatedAt,
          ),
      ),
      total,
    };
  }
}

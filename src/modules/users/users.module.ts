import { Module } from '@nestjs/common';
import { PrismaModule } from '../../infrastructure/prisma/prisma.module';
import { USER_REPOSITORY } from './application/ports/user.repository';
import { CreateUserUseCase } from './application/use-cases/create-user.usecase';
import { GetUserByIdUseCase } from './application/use-cases/get-user-by-id.usecase';
import { ListUsersUseCase } from './application/use-cases/list-users.usecase';
import { PrismaUserRepository } from './infrastructure/repositories/prisma-user.repository';
import { UsersController } from './presentation/controllers/users.controller';

@Module({
  imports: [PrismaModule],
  controllers: [UsersController],
  providers: [
    CreateUserUseCase,
    GetUserByIdUseCase,
    ListUsersUseCase,
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
  ],
  exports: [USER_REPOSITORY],
})
export class UsersModule {}

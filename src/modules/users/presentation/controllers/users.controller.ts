import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../../../common/pagination/pagination-query.dto';
import { CreateUserUseCase } from '../../application/use-cases/create-user.usecase';
import { GetUserByIdUseCase } from '../../application/use-cases/get-user-by-id.usecase';
import { ListUsersUseCase } from '../../application/use-cases/list-users.usecase';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UserResponseDto } from '../dtos/user-response.dto';

@ApiTags('users')
@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(
    private readonly createUser: CreateUserUseCase,
    private readonly getUserById: GetUserByIdUseCase,
    private readonly listUsers: ListUsersUseCase,
  ) {}

  @Post()
  @ApiCreatedResponse({ type: UserResponseDto })
  async create(
    @Body() dto: CreateUserDto,
  ): Promise<{ data: UserResponseDto; message: string }> {
    const user = await this.createUser.execute(dto);
    return {
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      message: 'User created',
    };
  }

  @Get(':id')
  @ApiOkResponse({ type: UserResponseDto })
  async getById(
    @Param('id') id: string,
  ): Promise<{ data: UserResponseDto }> {
    const user = await this.getUserById.execute(id);
    return {
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  @Get()
  @ApiOkResponse({ type: [UserResponseDto] })
  async list(
    @Query() query: PaginationQueryDto,
  ): Promise<{ data: UserResponseDto[]; meta: Record<string, unknown> }> {
    const limit = query.limit ?? 20;
    const offset = query.offset ?? 0;
    const { data, total } = await this.listUsers.execute({ limit, offset });

    return {
      data: data.map((user) => ({
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
      meta: {
        total,
        limit,
        offset,
      },
    };
  }
}

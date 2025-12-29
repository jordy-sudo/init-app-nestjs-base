import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiResponseDto<TData = unknown> {
  @ApiProperty({ enum: ['success', 'error'] })
  status!: 'success' | 'error';

  @ApiProperty()
  statusCode!: number;

  @ApiProperty()
  message!: string;

  @ApiPropertyOptional()
  data?: TData;

  @ApiPropertyOptional()
  meta?: Record<string, unknown> | null;

  @ApiPropertyOptional()
  traceId?: string;
}

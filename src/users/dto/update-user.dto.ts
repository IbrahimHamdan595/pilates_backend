import { IsString, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Sara Malik' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '+961 70 000 000' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ enum: ['admin', 'trainer', 'client'] })
  @IsOptional()
  @IsEnum(['admin', 'trainer', 'client'])
  role?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  avatar_url?: string;
}

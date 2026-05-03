import { IsEnum, IsOptional, IsString, IsDateString, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBookingDto {
  @ApiPropertyOptional({ enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'] })
  @IsOptional()
  @IsEnum(['pending', 'confirmed', 'cancelled', 'completed', 'no_show'])
  status?: string;

  @ApiPropertyOptional({ example: '2025-03-15' })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ example: '10:00' })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]\d|2[0-3]):([0-5]\d)$/, { message: 'start_time must be HH:MM format' })
  start_time?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

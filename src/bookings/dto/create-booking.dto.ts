import {
  IsUUID,
  IsDateString,
  IsString,
  IsOptional,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty({ example: 'uuid-of-trainer' })
  @IsUUID()
  trainer_id: string;

  @ApiProperty({ example: 'uuid-of-service' })
  @IsUUID()
  service_id: string;

  @ApiProperty({ example: '2025-03-15' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: '10:00' })
  @IsString()
  @Matches(/^([0-1]\d|2[0-3]):([0-5]\d)$/, { message: 'start_time must be HH:MM format' })
  start_time: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

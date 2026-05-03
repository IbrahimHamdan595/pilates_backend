import { IsUUID, IsString, IsOptional, IsInt, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTrainerDto {
  @ApiProperty({ example: 'uuid-of-user' })
  @IsUUID()
  user_id: string;

  @ApiPropertyOptional({ example: 'Reformer & Rehabilitation' })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsInt()
  years_experience?: number;

  @ApiPropertyOptional({ example: ['STOTT Pilates', 'PhysioU'] })
  @IsOptional()
  @IsArray()
  certifications?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  image_url?: string;
}

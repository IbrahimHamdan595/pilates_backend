import { IsString, IsNumber, IsInt, IsOptional, IsBoolean, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateServiceDto {
  @ApiProperty({ example: 'Reformer Pilates' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Full-body reformer workout...' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 75.00 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 55, description: 'Duration in minutes' })
  @IsInt()
  @Min(15)
  duration: number;

  @ApiPropertyOptional({ example: 'Reformer' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  image_url?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

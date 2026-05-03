import { IsEmail, IsString, IsEnum, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'Sara Malik' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'sara@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPass123!' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({ enum: ['admin', 'trainer', 'client'], default: 'client' })
  @IsOptional()
  @IsEnum(['admin', 'trainer', 'client'])
  role?: string;

  @ApiPropertyOptional({ example: '+961 70 000 000' })
  @IsOptional()
  @IsString()
  phone?: string;
}

import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateContactDto {
  @ApiProperty({ example: 'Sara Malik' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'sara@example.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+961 70 000 000' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'Booking enquiry' })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiProperty({ example: 'I would like to know more about your rehabilitation program.' })
  @IsString()
  @MinLength(10)
  message: string;
}

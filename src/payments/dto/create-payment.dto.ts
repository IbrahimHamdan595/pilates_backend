import { IsUUID, IsNumber, IsEnum, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiPropertyOptional({ example: 'uuid-of-booking' })
  @IsOptional()
  @IsUUID()
  booking_id?: string;

  @ApiProperty({ example: 75.00 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ enum: ['cash', 'card', 'bank_transfer', 'whatsapp_pay'] })
  @IsEnum(['cash', 'card', 'bank_transfer', 'whatsapp_pay'])
  method: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

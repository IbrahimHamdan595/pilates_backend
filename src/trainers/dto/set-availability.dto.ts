import { IsEnum, IsString, Matches, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AvailabilitySlotDto {
  @ApiProperty({ enum: ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'] })
  @IsEnum(['monday','tuesday','wednesday','thursday','friday','saturday','sunday'])
  day_of_week: string;

  @ApiProperty({ example: '09:00' })
  @IsString()
  @Matches(/^([0-1]\d|2[0-3]):([0-5]\d)$/, { message: 'start_time must be HH:MM' })
  start_time: string;

  @ApiProperty({ example: '17:00' })
  @IsString()
  @Matches(/^([0-1]\d|2[0-3]):([0-5]\d)$/, { message: 'end_time must be HH:MM' })
  end_time: string;
}

export class SetAvailabilityDto {
  @ApiProperty({ type: [AvailabilitySlotDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvailabilitySlotDto)
  slots: AvailabilitySlotDto[];
}

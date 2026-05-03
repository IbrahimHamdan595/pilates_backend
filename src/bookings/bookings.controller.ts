import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  @Roles('admin', 'trainer')
  @ApiOperation({ summary: 'List all bookings (Admin / Trainer)' })
  @ApiQuery({ name: 'date', required: false })
  @ApiQuery({ name: 'trainer_id', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(
    @Query('date') date?: string,
    @Query('trainer_id') trainer_id?: string,
    @Query('status') status?: string,
  ) {
    return this.bookingsService.findAll({ date, trainer_id, status });
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my bookings' })
  getMyBookings(@CurrentUser('id') userId: string) {
    return this.bookingsService.findAll({ user_id: userId });
  }

  @Get('stats')
  @Roles('admin')
  @ApiOperation({ summary: 'Get booking statistics (Admin only)' })
  getStats() {
    return this.bookingsService.getStats();
  }

  @Get('available-slots')
  @ApiOperation({ summary: 'Get available time slots for a trainer/service/date' })
  @ApiQuery({ name: 'trainer_id', required: true })
  @ApiQuery({ name: 'date', required: true })
  @ApiQuery({ name: 'service_id', required: true })
  getAvailableSlots(
    @Query('trainer_id') trainerId: string,
    @Query('date') date: string,
    @Query('service_id') serviceId: string,
  ) {
    return this.bookingsService.getAvailableSlots(trainerId, date, serviceId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a booking' })
  create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(userId, dto);
  }

  @Patch(':id')
  @Roles('admin', 'trainer')
  @ApiOperation({ summary: 'Update booking status (Admin / Trainer)' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBookingDto,
  ) {
    return this.bookingsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel booking' })
  cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
  ) {
    return this.bookingsService.cancel(id, userId, role === 'admin');
  }
}

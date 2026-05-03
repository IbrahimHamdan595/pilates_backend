import {
  Controller, Get, Post, Body, Patch, Param,
  Delete, UseGuards, ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TrainersService } from './trainers.service';
import { CreateTrainerDto } from './dto/create-trainer.dto';
import { SetAvailabilityDto } from './dto/set-availability.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Trainers')
@Controller('trainers')
export class TrainersController {
  constructor(private readonly trainersService: TrainersService) {}

  @Get()
  @ApiOperation({ summary: 'List all active trainers (public)' })
  findAll() {
    return this.trainersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get trainer profile (public)' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.trainersService.findOne(id);
  }

  @Get(':id/availability')
  @ApiOperation({ summary: 'Get trainer availability (public)' })
  getAvailability(@Param('id', ParseUUIDPipe) id: string) {
    return this.trainersService.getAvailability(id);
  }

  @Get(':id/bookings')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'trainer')
  @ApiOperation({ summary: 'Get trainer bookings (Admin / Trainer)' })
  getBookings(@Param('id', ParseUUIDPipe) id: string) {
    return this.trainersService.getTrainerBookings(id);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Add trainer (Admin only)' })
  create(@Body() dto: CreateTrainerDto) {
    return this.trainersService.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Update trainer (Admin only)' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateTrainerDto>,
  ) {
    return this.trainersService.update(id, dto);
  }

  @Post(':id/availability')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'trainer')
  @ApiOperation({ summary: 'Set trainer availability (Admin / Trainer)' })
  setAvailability(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetAvailabilityDto,
  ) {
    return this.trainersService.setAvailability(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Deactivate trainer (Admin only)' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.trainersService.remove(id);
  }
}

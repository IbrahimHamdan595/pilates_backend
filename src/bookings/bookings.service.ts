import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
  BadRequestException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.module';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

const BOOKING_SELECT = `
  SELECT
    b.*,
    json_build_object('id', u.id, 'name', u.name, 'email', u.email, 'phone', u.phone) AS users,
    json_build_object(
      'id', t.id, 'specialization', t.specialization,
      'users', json_build_object('name', tu.name, 'email', tu.email)
    ) AS trainers,
    json_build_object('id', s.id, 'name', s.name, 'price', s.price, 'duration', s.duration, 'category', s.category) AS services
  FROM bookings b
  JOIN users u ON u.id = b.user_id
  JOIN trainers t ON t.id = b.trainer_id
  JOIN users tu ON tu.id = t.user_id
  JOIN services s ON s.id = b.service_id
`;

@Injectable()
export class BookingsService {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  async findAll(filters?: { date?: string; trainer_id?: string; status?: string; user_id?: string }) {
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters?.date) { params.push(filters.date); conditions.push(`b.date = $${params.length}`); }
    if (filters?.trainer_id) { params.push(filters.trainer_id); conditions.push(`b.trainer_id = $${params.length}`); }
    if (filters?.status) { params.push(filters.status); conditions.push(`b.status = $${params.length}`); }
    if (filters?.user_id) { params.push(filters.user_id); conditions.push(`b.user_id = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await this.db.query(
      `${BOOKING_SELECT} ${where} ORDER BY b.date DESC, b.start_time ASC`,
      params,
    );
    return result.rows;
  }

  async findOne(id: string) {
    const result = await this.db.query(
      `${BOOKING_SELECT} WHERE b.id = $1`,
      [id],
    );
    if (!result.rows[0]) throw new NotFoundException('Booking not found');
    return result.rows[0];
  }

  async create(userId: string, dto: CreateBookingDto) {
    const svcResult = await this.db.query('SELECT duration FROM services WHERE id = $1', [dto.service_id]);
    if (!svcResult.rows[0]) throw new NotFoundException('Service not found');
    const endTime = this.addMinutes(dto.start_time, svcResult.rows[0].duration);

    const existing = await this.db.query(
      `SELECT id FROM bookings WHERE trainer_id = $1 AND date = $2 AND start_time = $3 AND status != 'cancelled'`,
      [dto.trainer_id, dto.date, dto.start_time],
    );
    if (existing.rows.length > 0) throw new ConflictException('This time slot is already booked');

    const dayOfWeek = this.getDayOfWeek(dto.date);
    const availability = await this.db.query(
      'SELECT * FROM availability WHERE trainer_id = $1 AND day_of_week = $2 AND is_active = true',
      [dto.trainer_id, dayOfWeek],
    );
    if (availability.rows.length === 0) throw new BadRequestException('Trainer is not available on this day');

    const withinAvailability = availability.rows.some(
      (slot) => dto.start_time >= slot.start_time && endTime <= slot.end_time,
    );
    if (!withinAvailability) throw new BadRequestException('Requested time is outside trainer availability');

    const result = await this.db.query(
      `INSERT INTO bookings (user_id, trainer_id, service_id, date, start_time, end_time, notes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending') RETURNING *`,
      [userId, dto.trainer_id, dto.service_id, dto.date, dto.start_time, endTime, dto.notes || null],
    );
    return result.rows[0];
  }

  async update(id: string, dto: UpdateBookingDto) {
    const fields = Object.keys(dto).filter((k) => dto[k] !== undefined);
    if (fields.length === 0) return this.findOne(id);

    const sets = fields.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = fields.map((k) => dto[k]);

    const result = await this.db.query(
      `UPDATE bookings SET ${sets} WHERE id = $1 RETURNING *`,
      [id, ...values],
    );
    if (!result.rows[0]) throw new NotFoundException('Booking not found');
    return result.rows[0];
  }

  async cancel(id: string, userId: string, isAdmin: boolean) {
    const booking = await this.findOne(id);
    if (!isAdmin && booking.user_id !== userId) {
      throw new BadRequestException("Cannot cancel another user's booking");
    }
    return this.update(id, { status: 'cancelled' });
  }

  async getAvailableSlots(trainerId: string, date: string, serviceId: string) {
    const dayOfWeek = this.getDayOfWeek(date);

    const svcResult = await this.db.query('SELECT duration FROM services WHERE id = $1', [serviceId]);
    if (!svcResult.rows[0]) throw new NotFoundException('Service not found');
    const duration = svcResult.rows[0].duration;

    const availability = await this.db.query(
      'SELECT * FROM availability WHERE trainer_id = $1 AND day_of_week = $2 AND is_active = true',
      [trainerId, dayOfWeek],
    );
    if (availability.rows.length === 0) return [];

    const existingResult = await this.db.query(
      `SELECT start_time, end_time FROM bookings WHERE trainer_id = $1 AND date = $2 AND status != 'cancelled'`,
      [trainerId, date],
    );
    const existingBookings = existingResult.rows;

    const slots: string[] = [];
    for (const avail of availability.rows) {
      let currentTime = avail.start_time;
      while (this.addMinutes(currentTime, duration) <= avail.end_time) {
        const endTime = this.addMinutes(currentTime, duration);
        const isBooked = existingBookings.some((b) => currentTime < b.end_time && endTime > b.start_time);
        if (!isBooked) slots.push(currentTime);
        currentTime = this.addMinutes(currentTime, 30);
      }
    }
    return slots;
  }

  async getStats() {
    const today = new Date().toISOString().split('T')[0];
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0];

    const [total, thisMonth, todayCount, revenueData] = await Promise.all([
      this.db.query('SELECT COUNT(*) FROM bookings'),
      this.db.query('SELECT COUNT(*) FROM bookings WHERE date >= $1', [monthStart]),
      this.db.query('SELECT COUNT(*) FROM bookings WHERE date = $1', [today]),
      this.db.query(`SELECT s.price FROM bookings b JOIN services s ON s.id = b.service_id WHERE b.status = 'completed'`),
    ]);

    const totalRevenue = revenueData.rows.reduce((sum, r) => sum + Number(r.price), 0);

    return {
      total: parseInt(total.rows[0].count),
      thisMonth: parseInt(thisMonth.rows[0].count),
      today: parseInt(todayCount.rows[0].count),
      totalRevenue,
    };
  }

  private addMinutes(time: string, minutes: number): string {
    const [h, m] = time.split(':').map(Number);
    const total = h * 60 + m + minutes;
    const newH = Math.floor(total / 60) % 24;
    const newM = total % 60;
    return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
  }

  private getDayOfWeek(dateStr: string): string {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date(dateStr).getDay()];
  }
}

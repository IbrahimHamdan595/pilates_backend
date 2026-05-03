import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.module';
import { CreateTrainerDto } from './dto/create-trainer.dto';
import { SetAvailabilityDto } from './dto/set-availability.dto';

@Injectable()
export class TrainersService {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  async findAll() {
    const result = await this.db.query(`
      SELECT
        t.*,
        json_build_object('id', u.id, 'name', u.name, 'email', u.email, 'phone', u.phone, 'avatar_url', u.avatar_url) AS users
      FROM trainers t
      JOIN users u ON u.id = t.user_id
      WHERE t.is_active = true
      ORDER BY t.created_at ASC
    `);
    return result.rows;
  }

  async findOne(id: string) {
    const trainerResult = await this.db.query(`
      SELECT
        t.*,
        json_build_object('id', u.id, 'name', u.name, 'email', u.email, 'phone', u.phone, 'avatar_url', u.avatar_url) AS users
      FROM trainers t
      JOIN users u ON u.id = t.user_id
      WHERE t.id = $1
    `, [id]);

    if (!trainerResult.rows[0]) throw new NotFoundException('Trainer not found');

    const availResult = await this.db.query(
      'SELECT * FROM availability WHERE trainer_id = $1 ORDER BY day_of_week',
      [id],
    );

    return { ...trainerResult.rows[0], availability: availResult.rows };
  }

  async create(dto: CreateTrainerDto) {
    const result = await this.db.query(
      `INSERT INTO trainers (user_id, specialization, bio, years_experience, certifications, image_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [dto.user_id, dto.specialization || null, dto.bio || null, dto.years_experience || null, dto.certifications || null, dto.image_url || null],
    );

    await this.db.query("UPDATE users SET role = 'trainer' WHERE id = $1", [dto.user_id]);
    return result.rows[0];
  }

  async update(id: string, dto: Partial<CreateTrainerDto>) {
    const fields = Object.keys(dto).filter((k) => dto[k] !== undefined);
    if (fields.length === 0) return this.findOne(id);

    const sets = fields.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = fields.map((k) => dto[k]);

    const result = await this.db.query(
      `UPDATE trainers SET ${sets} WHERE id = $1 RETURNING *`,
      [id, ...values],
    );
    if (!result.rows[0]) throw new NotFoundException('Trainer not found');
    return result.rows[0];
  }

  async remove(id: string) {
    const result = await this.db.query(
      'UPDATE trainers SET is_active = false WHERE id = $1 RETURNING id',
      [id],
    );
    if (!result.rows[0]) throw new NotFoundException('Trainer not found');
    return { message: 'Trainer deactivated' };
  }

  async getAvailability(trainerId: string) {
    const result = await this.db.query(
      'SELECT * FROM availability WHERE trainer_id = $1 AND is_active = true ORDER BY day_of_week',
      [trainerId],
    );
    return result.rows;
  }

  async setAvailability(trainerId: string, dto: SetAvailabilityDto) {
    await this.db.query('DELETE FROM availability WHERE trainer_id = $1', [trainerId]);

    if (!dto.slots || dto.slots.length === 0) return [];

    const placeholders = dto.slots.map((_, i) => `($1, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4}, true)`).join(', ');
    const values: any[] = [trainerId];
    for (const slot of dto.slots) {
      values.push(slot.day_of_week, slot.start_time, slot.end_time);
    }

    const result = await this.db.query(
      `INSERT INTO availability (trainer_id, day_of_week, start_time, end_time, is_active) VALUES ${placeholders} RETURNING *`,
      values,
    );
    return result.rows;
  }

  async getTrainerBookings(trainerId: string) {
    const result = await this.db.query(`
      SELECT
        b.*,
        json_build_object('id', u.id, 'name', u.name, 'email', u.email, 'phone', u.phone) AS users,
        json_build_object('id', s.id, 'name', s.name, 'price', s.price, 'duration', s.duration) AS services
      FROM bookings b
      JOIN users u ON u.id = b.user_id
      JOIN services s ON s.id = b.service_id
      WHERE b.trainer_id = $1
      ORDER BY b.date DESC
    `, [trainerId]);
    return result.rows;
  }
}

import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.module';
import { CreateServiceDto } from './dto/create-service.dto';

@Injectable()
export class ServicesService {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  async findAll(activeOnly = true) {
    const where = activeOnly ? 'WHERE is_active = true' : '';
    const result = await this.db.query(
      `SELECT * FROM services ${where} ORDER BY category, name`,
    );
    return result.rows;
  }

  async findOne(id: string) {
    const result = await this.db.query('SELECT * FROM services WHERE id = $1', [id]);
    if (!result.rows[0]) throw new NotFoundException('Service not found');
    return result.rows[0];
  }

  async create(dto: CreateServiceDto) {
    const result = await this.db.query(
      `INSERT INTO services (name, description, price, duration, category, image_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [dto.name, dto.description || null, dto.price, dto.duration, dto.category || null, dto.image_url || null],
    );
    return result.rows[0];
  }

  async update(id: string, dto: Partial<CreateServiceDto>) {
    const fields = Object.keys(dto).filter((k) => dto[k] !== undefined);
    if (fields.length === 0) return this.findOne(id);

    const sets = fields.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = fields.map((k) => dto[k]);

    const result = await this.db.query(
      `UPDATE services SET ${sets} WHERE id = $1 RETURNING *`,
      [id, ...values],
    );
    if (!result.rows[0]) throw new NotFoundException('Service not found');
    return result.rows[0];
  }

  async remove(id: string) {
    const result = await this.db.query(
      'UPDATE services SET is_active = false WHERE id = $1 RETURNING id',
      [id],
    );
    if (!result.rows[0]) throw new NotFoundException('Service not found');
    return { message: 'Service deactivated' };
  }
}

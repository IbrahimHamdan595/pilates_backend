import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import { DATABASE_POOL } from '../database/database.module';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  async findAll(role?: string) {
    const params: any[] = [];
    let where = '';
    if (role) {
      params.push(role);
      where = 'WHERE role = $1';
    }
    const result = await this.db.query(
      `SELECT id, name, email, phone, role, avatar_url, is_active, created_at
       FROM users ${where} ORDER BY created_at DESC`,
      params,
    );
    return result.rows;
  }

  async findOne(id: string) {
    const result = await this.db.query(
      'SELECT id, name, email, phone, role, avatar_url, is_active, created_at FROM users WHERE id = $1',
      [id],
    );
    if (!result.rows[0]) throw new NotFoundException('User not found');
    return result.rows[0];
  }

  async create(dto: CreateUserDto) {
    const existing = await this.db.query('SELECT id FROM users WHERE email = $1', [dto.email]);
    if (existing.rows.length > 0) throw new ConflictException('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const result = await this.db.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, phone, role, is_active, created_at`,
      [dto.name, dto.email, dto.phone || null, passwordHash, dto.role || 'client'],
    );
    return result.rows[0];
  }

  async update(id: string, dto: UpdateUserDto) {
    const fields = Object.keys(dto).filter((k) => k !== 'password' && dto[k] !== undefined);
    if (fields.length === 0) return this.findOne(id);

    const sets = fields.map((k, i) => `${k} = $${i + 2}`).join(', ');
    const values = fields.map((k) => dto[k]);

    const result = await this.db.query(
      `UPDATE users SET ${sets} WHERE id = $1
       RETURNING id, name, email, phone, role, avatar_url, is_active, created_at`,
      [id, ...values],
    );
    if (!result.rows[0]) throw new NotFoundException('User not found');
    return result.rows[0];
  }

  async remove(id: string) {
    const result = await this.db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
    if (!result.rows[0]) throw new NotFoundException('User not found');
    return { message: 'User deleted successfully' };
  }

  async getStats() {
    const [total, clients, trainers] = await Promise.all([
      this.db.query('SELECT COUNT(*) FROM users'),
      this.db.query("SELECT COUNT(*) FROM users WHERE role = 'client'"),
      this.db.query("SELECT COUNT(*) FROM users WHERE role = 'trainer'"),
    ]);
    return {
      total: parseInt(total.rows[0].count),
      clients: parseInt(clients.rows[0].count),
      trainers: parseInt(trainers.rows[0].count),
    };
  }
}

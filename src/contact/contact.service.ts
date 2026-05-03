import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.module';

@Injectable()
export class ContactService {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  async create(dto: { name: string; email: string; phone?: string; subject?: string; message: string }) {
    await this.db.query(
      'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES ($1, $2, $3, $4, $5)',
      [dto.name, dto.email, dto.phone || null, dto.subject || null, dto.message],
    );
    return { message: 'Message received. We will get back to you shortly.' };
  }

  async findAll() {
    const result = await this.db.query(
      'SELECT * FROM contact_messages ORDER BY created_at DESC',
    );
    return result.rows;
  }

  async markRead(id: string) {
    const result = await this.db.query(
      'UPDATE contact_messages SET is_read = true WHERE id = $1 RETURNING *',
      [id],
    );
    return result.rows[0];
  }
}

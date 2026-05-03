import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.module';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  async findAll(userId?: string) {
    const params: any[] = [];
    const where = userId ? 'WHERE p.user_id = $1' : '';
    if (userId) params.push(userId);

    const result = await this.db.query(`
      SELECT
        p.*,
        json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS users,
        CASE WHEN b.id IS NOT NULL THEN
          json_build_object('id', b.id, 'date', b.date, 'start_time', b.start_time,
            'services', json_build_object('name', s.name))
        ELSE NULL END AS bookings
      FROM payments p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN bookings b ON b.id = p.booking_id
      LEFT JOIN services s ON s.id = b.service_id
      ${where}
      ORDER BY p.created_at DESC
    `, params);
    return result.rows;
  }

  async findOne(id: string) {
    const result = await this.db.query(`
      SELECT
        p.*,
        json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS users,
        CASE WHEN b.id IS NOT NULL THEN row_to_json(b.*) ELSE NULL END AS bookings
      FROM payments p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN bookings b ON b.id = p.booking_id
      WHERE p.id = $1
    `, [id]);
    if (!result.rows[0]) throw new NotFoundException('Payment not found');
    return result.rows[0];
  }

  async create(userId: string, dto: CreatePaymentDto) {
    const result = await this.db.query(
      `INSERT INTO payments (booking_id, user_id, amount, currency, method, reference, notes, status, paid_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'paid', NOW()) RETURNING *`,
      [dto.booking_id || null, userId, dto.amount, dto.currency || 'USD', dto.method || 'cash', dto.reference || null, dto.notes || null],
    );

    if (dto.booking_id) {
      await this.db.query(
        "UPDATE bookings SET status = 'confirmed' WHERE id = $1",
        [dto.booking_id],
      );
    }

    return result.rows[0];
  }

  async updateStatus(id: string, status: string) {
    const extra = status === 'refunded' ? ', paid_at = NULL' : '';
    const result = await this.db.query(
      `UPDATE payments SET status = $2${extra} WHERE id = $1 RETURNING *`,
      [id, status],
    );
    if (!result.rows[0]) throw new NotFoundException('Payment not found');
    return result.rows[0];
  }

  async getRevenueStats() {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString();

    const [totalData, monthData, lastMonthData] = await Promise.all([
      this.db.query("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'paid'"),
      this.db.query("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'paid' AND paid_at >= $1", [monthStart]),
      this.db.query("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'paid' AND paid_at >= $1 AND paid_at <= $2", [lastMonthStart, lastMonthEnd]),
    ]);

    return {
      total: Number(totalData.rows[0].total),
      thisMonth: Number(monthData.rows[0].total),
      lastMonth: Number(lastMonthData.rows[0].total),
    };
  }
}

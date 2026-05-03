import { Injectable, UnauthorizedException, ConflictException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import { DATABASE_POOL } from '../database/database.module';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DATABASE_POOL) private readonly db: Pool,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.db.query('SELECT id FROM users WHERE email = $1', [dto.email]);
    if (existing.rows.length > 0) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const result = await this.db.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'client')
       RETURNING id, name, email, phone, role, is_active, created_at`,
      [dto.name, dto.email, dto.phone || null, passwordHash],
    );

    return { user: result.rows[0], message: 'Registration successful' };
  }

  async login(dto: LoginDto) {
    const result = await this.db.query('SELECT * FROM users WHERE email = $1', [dto.email]);
    const user = result.rows[0];

    if (!user || !user.is_active) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await bcrypt.compare(dto.password, user.password_hash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { password_hash, ...profile } = user;
    const access_token = this.jwtService.sign({ sub: user.id, role: user.role });
    const refresh_token = this.jwtService.sign({ sub: user.id, type: 'refresh' }, { expiresIn: '30d' });

    return { access_token, refresh_token, user: profile };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      if (payload.type !== 'refresh') throw new Error();

      const result = await this.db.query('SELECT id, role FROM users WHERE id = $1 AND is_active = true', [payload.sub]);
      if (!result.rows[0]) throw new Error();

      const user = result.rows[0];
      const access_token = this.jwtService.sign({ sub: user.id, role: user.role });
      const new_refresh_token = this.jwtService.sign({ sub: user.id, type: 'refresh' }, { expiresIn: '30d' });

      return { access_token, refresh_token: new_refresh_token };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async getProfile(userId: string) {
    const result = await this.db.query(
      'SELECT id, name, email, phone, role, avatar_url, is_active, created_at FROM users WHERE id = $1',
      [userId],
    );
    if (!result.rows[0]) throw new UnauthorizedException('User not found');
    return result.rows[0];
  }
}

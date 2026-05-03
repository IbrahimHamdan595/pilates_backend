# Pelates Backend — NestJS

REST API for the Pelates Pilates & Rehabilitation Clinic.

## Setup

```bash
cp .env.example .env   # fill in your Supabase credentials
pnpm install
pnpm run start:dev     # http://localhost:3001/api
```

Swagger docs: `http://localhost:3001/api/docs`

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default `3001`) |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key (never expose to client) |
| `JWT_SECRET` | Supabase JWT secret (Settings → API) |
| `FRONTEND_URL` | Allowed CORS origin (e.g. `http://localhost:3000`) |

## Database

SQL files live in `database/`:

```bash
# 1. Run in Supabase SQL Editor:
database/schema.sql   # creates all tables, enums, RLS policies, indexes
database/seed.sql     # inserts sample services and testimonials
```

## Modules

| Module | Routes |
|--------|--------|
| Auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/refresh` · `GET /auth/profile` |
| Users | `GET/POST /users` · `PATCH/DELETE /users/:id` |
| Bookings | `GET/POST /bookings` · `GET /bookings/my` · `GET /bookings/available-slots` · `PATCH/DELETE /bookings/:id` |
| Trainers | `GET/POST /trainers` · `GET/PATCH/DELETE /trainers/:id` · `POST /trainers/:id/availability` |
| Services | `GET/POST /services` · `PATCH/DELETE /services/:id` |
| Payments | `GET/POST /payments` · `GET /payments/my` · `GET /payments/stats` |
| Contact | `POST /contact` · `GET /contact` (Admin) |

## Scripts

```bash
pnpm run start:dev    # development (watch)
pnpm run build        # production build
pnpm run start:prod   # run built output
pnpm run lint         # ESLint
pnpm run test         # Jest unit tests
```

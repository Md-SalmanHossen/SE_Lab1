# FixPulse BD — Backend (full reference code)

Finished reference version of all modules (Phases 1–12). Build your own project phase by phase and use this to compare.

## Setup
```bash
cp .env.example .env          # set DATABASE_URL and JWT_SECRET
npm install                   # also runs prisma generate
npx prisma migrate dev        # applies prisma/migrations
npx prisma db seed            # categories + admin/tech/staff
npm run dev
```
Seed logins: admin@fixpulse.com / Admin@12345 · tech@fixpulse.com / Tech@12345 · staff@fixpulse.com / Staff@12345

Docker: `docker compose up --build -d` (see handbook Chapter 9).

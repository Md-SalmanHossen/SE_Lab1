// src/config/prisma.ts
// One shared PrismaClient for the whole app.
// Prisma 7 talks to PostgreSQL through a "driver adapter" (@prisma/adapter-pg uses the `pg` driver).
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import { env } from "./env.js";

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });

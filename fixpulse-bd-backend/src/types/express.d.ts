// src/types/express.d.ts
// Tells TypeScript that `req.user` exists after the authenticate middleware runs.
import type { Role } from "../generated/prisma/enums.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: Role;
      };
    }
  }
}

export {};

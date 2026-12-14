// src/middlewares/auth.ts
// authenticate: checks the "Authorization: Bearer <token>" header and sets req.user.
// authorize:    allows only the listed roles (RBAC).
import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import type { Role } from "../generated/prisma/enums.js";
import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/jwt.js";

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Authentication required. Send 'Authorization: Bearer <token>'.");
  }

  const token = header.slice(7);
  const payload = verifyToken(token); // throws if invalid/expired → error handler sends 401

  // Check the user still exists and is active (an admin may have deactivated them).
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, role: true, isActive: true },
  });
  if (!user || !user.isActive) {
    throw new AppError(401, "User not found or account is deactivated.");
  }

  req.user = { id: user.id, role: user.role };
  next();
}

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new AppError(401, "Authentication required.");
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(403, `Access denied. Allowed roles: ${allowedRoles.join(", ")}.`);
    }
    next();
  };
}

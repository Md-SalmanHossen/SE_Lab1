// src/middlewares/errorHandler.ts
// The ONE place where errors become HTTP responses.
// Express 5 sends errors from async handlers here automatically.
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { Prisma } from "../generated/prisma/client.js";
import { AppError } from "../utils/AppError.js";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  let statusCode = 500;
  let message = "Something went wrong on the server.";
  let details: unknown;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed.";
    details = err.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
  } else if (err instanceof jwt.TokenExpiredError) {
    statusCode = 401;
    message = "Token expired. Please log in again.";
  } else if (err instanceof jwt.JsonWebTokenError) {
    statusCode = 401;
    message = "Invalid token.";
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      statusCode = 409;
      message = "A record with this value already exists.";
      details = err.meta;
    } else if (err.code === "P2025") {
      statusCode = 404;
      message = "Record not found.";
    } else if (err.code === "P2003") {
      statusCode = 400;
      message = "Related record does not exist.";
    }
  } else if (err instanceof SyntaxError && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON in request body.";
  }

  if (statusCode === 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.NODE_ENV === "development" && statusCode === 500 && err instanceof Error
      ? { stack: err.stack }
      : {}),
  });
}

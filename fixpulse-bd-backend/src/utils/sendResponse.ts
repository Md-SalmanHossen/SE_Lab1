// src/utils/sendResponse.ts
// Every successful response has the same shape:
// { success: true, message: "...", data: ..., meta?: {...} }
import type { Response } from "express";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface SuccessPayload<T> {
  statusCode?: number;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export function sendResponse<T>(res: Response, payload: SuccessPayload<T>): void {
  const { statusCode = 200, message, data, meta } = payload;
  res.status(statusCode).json({ success: true, message, data, ...(meta ? { meta } : {}) });
}

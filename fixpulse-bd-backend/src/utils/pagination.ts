// src/utils/pagination.ts
// Turns ?page=2&limit=10 into Prisma's skip/take and builds the "meta" object.
import type { PaginationMeta } from "./sendResponse.js";

export function getPagination(page: number, limit: number) {
  return { skip: (page - 1) * limit, take: limit };
}

export function buildMeta(page: number, limit: number, total: number): PaginationMeta {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

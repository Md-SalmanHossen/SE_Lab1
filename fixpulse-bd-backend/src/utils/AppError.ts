// src/utils/AppError.ts
// A custom error that carries an HTTP status code.
// Services throw it; the global error handler turns it into a JSON response.
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

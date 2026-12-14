// src/middlewares/validate.ts
// Checks req.body / req.query / req.params with a Zod schema BEFORE the controller runs.
// The cleaned (parsed) values are saved on res.locals so controllers get correct types,
// e.g. "page" from the query string becomes a number.
import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

interface RequestSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export function validate(schemas: RequestSchemas) {
  return (req: Request, res: Response, next: NextFunction) => {
    // .parse() throws a ZodError on bad input → error handler sends 400
    if (schemas.body) res.locals.body = schemas.body.parse(req.body ?? {});
    if (schemas.query) res.locals.query = schemas.query.parse(req.query);
    if (schemas.params) res.locals.params = schemas.params.parse(req.params);
    next();
  };
}

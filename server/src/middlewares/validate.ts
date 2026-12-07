import type { NextFunction, Request, Response } from "express";
import { z, type ZodType } from "zod";
import { ApiError } from "../utils/ApiError.js";

interface Schemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

/**
 * Validates and coerces request parts with Zod.
 * Parsed values are stored on res.locals.validated so handlers read typed data
 * (Express 5 makes req.query a read-only getter).
 */
export const validate =
  (schemas: Schemas) => (req: Request, res: Response, next: NextFunction) => {
    const validated: Record<string, unknown> = {};

    for (const key of ["body", "query", "params"] as const) {
      const schema = schemas[key];
      if (!schema) continue;
      const result = schema.safeParse(req[key]);
      if (!result.success) {
        return next(
          ApiError.badRequest("Some fields need attention", z.flattenError(result.error)),
        );
      }
      validated[key] = result.data;
    }

    res.locals.validated = validated;
    next();
  };

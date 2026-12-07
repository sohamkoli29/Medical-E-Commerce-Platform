import type { NextFunction, Request, Response } from "express";
import { Prisma } from "../generated/prisma/client.js";
import { isProd } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

interface ErrorBody {
  success: false;
  data: null;
  message: string;
  details?: unknown;
}

/** Central error handler: every thrown error ends up here as { success, data, message }. */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  let status = 500;
  let message = "Something went wrong on our side. Please try again.";
  let details: unknown;

  if (err instanceof ApiError) {
    status = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      status = 409;
      message = "A record with these details already exists";
    } else if (err.code === "P2025") {
      status = 404;
      message = "Record not found";
    }
  } else if (err instanceof SyntaxError && "body" in err) {
    status = 400;
    message = "Request body is not valid JSON";
  }

  if (status >= 500) console.error(err);

  const body: ErrorBody = { success: false, data: null, message };
  if (details !== undefined) body.details = details;
  if (!isProd && status >= 500 && err instanceof Error) body.details = err.stack;

  res.status(status).json(body);
}

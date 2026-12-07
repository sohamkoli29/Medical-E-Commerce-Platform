import type { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Express 5 already forwards rejected promises to the error handler,
 * so this wrapper mainly gives controllers a consistent, typed signature.
 */
export const asyncHandler =
  <Req extends Request = Request>(
    fn: (req: Req, res: Response, next: NextFunction) => Promise<unknown>,
  ): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req as Req, res, next)).catch(next);
  };

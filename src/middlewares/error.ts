import type { Request, Response, NextFunction } from "express";
import { logger } from "../lib/logger";

export function errorHandler(
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) {
    logger.error({ err, path: req.path }, "unhandled_error");
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({
        error: err.message || "internal_error",
    });
}

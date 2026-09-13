import { Request, Response, NextFunction } from "express";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(`[API Error] ${req.method} ${req.path}:`, err.message || err);

  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || "INTERNAL_SERVER_ERROR",
      message: process.env.NODE_ENV === "production" && statusCode === 500
        ? "An unexpected error occurred. Please try again later."
        : message,
    },
  });
};

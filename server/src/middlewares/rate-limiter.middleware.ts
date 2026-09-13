import rateLimit from "express-rate-limit";

// Rate limiter for authentication endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 requests per windowMs
  message: {
    success: false,
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Too many authentication requests, please try again later.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for expensive AI generation endpoints
export const aiRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // Limit each IP to 20 AI requests per minute
  message: {
    success: false,
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "AI generation rate limit exceeded. Please wait a moment before trying again.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

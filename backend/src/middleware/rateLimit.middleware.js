/**
 * Rate Limiting Middleware
 * Berlapis: global, per IP, per user, dan endpoint spesifik
 */
import rateLimit from 'express-rate-limit';
import env from '../config/env.js';

/**
 * Rate limiter global
 */
export const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS, // 15 menit
  max: env.RATE_LIMIT_MAX_REQUESTS, // 100 request
  message: {
    success: false,
    message: 'Terlalu banyak request, coba lagi nanti',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
});

/**
 * Rate limiter untuk endpoint autentikasi (lebih ketat)
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10, // 10 request
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login, coba lagi nanti',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
  skipSuccessfulRequests: false,
});

/**
 * Rate limiter untuk endpoint write (POST, PUT, DELETE)
 */
export const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 50, // 50 request
  message: {
    success: false,
    message: 'Terlalu banyak request tulis, coba lagi nanti',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
});

/**
 * Rate limiter untuk endpoint sensitif (reset password, dll)
 */
export const sensitiveLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 5, // 5 request
  message: {
    success: false,
    message: 'Terlalu banyak request sensitif, coba lagi nanti',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
});

/**
 * Rate limiter untuk upload file
 */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 20, // 20 upload
  message: {
    success: false,
    message: 'Terlalu banyak upload, coba lagi nanti',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
});

/**
 * Custom rate limiter dengan konfigurasi dinamis
 * @param {object} options
 */
export function createCustomLimiter(options = {}) {
  return rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000,
    max: options.max || 100,
    message: options.message || {
      success: false,
      message: 'Terlalu banyak request, coba lagi nanti',
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: options.keyGenerator || ((req) => req.ip),
    ...options,
  });
}

export default {
  globalLimiter,
  authLimiter,
  writeLimiter,
  sensitiveLimiter,
  uploadLimiter,
  createCustomLimiter,
};
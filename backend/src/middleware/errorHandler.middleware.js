/**
 * Error Handler Middleware
 * Menangani semua error dan mengirim respons seragam
 */
import logger from '../config/logger.js';
import env from '../config/env.js';

/**
 * Custom error class
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Not found handler
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan',
  });
}

/**
 * Error handler utama
 */
export function errorHandler(err, req, res, next) {
  // Log error
  logger.error({
    err,
    req: {
      method: req.method,
      url: req.url,
      ip: req.ip,
    },
  }, 'Error terjadi');
  
  // Prisma errors
  if (err.code === 'P2002') {
    return res.status(409).json({
      success: false,
      message: 'Data sudah ada',
      field: err.meta?.target,
    });
  }
  
  if (err.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Data tidak ditemukan',
    });
  }
  
  // AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
    });
  }
  
  // Validation errors (Zod)
  if (err.name === 'ZodError') {
    return res.status(400).json({
      success: false,
      message: 'Validasi gagal',
      errors: err.errors,
    });
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid',
    });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token kedaluwarsa',
    });
  }
  
  // Default error
  const statusCode = err.statusCode || 500;
  const message = env.NODE_ENV === 'development' 
    ? err.message 
    : 'Terjadi kesalahan server';
  
  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

/**
 * Async handler wrapper
 * Menangkap error dari async functions
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export default {
  AppError,
  notFoundHandler,
  errorHandler,
  asyncHandler,
};
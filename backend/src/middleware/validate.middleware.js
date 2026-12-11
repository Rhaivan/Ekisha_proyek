/**
 * Validation Middleware
 * Validasi input menggunakan Zod schema
 */
import { z } from 'zod';
import logger from '../config/logger.js';

/**
 * Validasi request berdasarkan schema Zod
 * @param {z.ZodSchema} schema - Zod schema
 * @param {string} property - Property yang divalidasi ('body', 'query', 'params', 'cookies')
 */
export function validate(schema, property = 'body') {
  return (req, res, next) => {
    try {
      const data = req[property];
      const validated = schema.parse(data);
      
      // Replace dengan data yang sudah divalidasi dan ditransformasi
      req[property] = validated;
      
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const messages = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        
        logger.warn({ validationErrors: messages }, 'Validasi gagal');
        
        return res.status(400).json({
          success: false,
          message: 'Validasi gagal',
          errors: messages,
        });
      }
      
      logger.error({ err: error }, 'Error validasi');
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan server',
      });
    }
  };
}

/**
 * Validasi multiple properties sekaligus
 * @param {object} schemas - Object dengan property sebagai key dan schema sebagai value
 */
export function validateMultiple(schemas) {
  return (req, res, next) => {
    const errors = [];
    
    for (const [property, schema] of Object.entries(schemas)) {
      try {
        const data = req[property];
        const validated = schema.parse(data);
        req[property] = validated;
      } catch (error) {
        if (error instanceof z.ZodError) {
          error.errors.forEach((err) => {
            errors.push({
              field: `${property}.${err.path.join('.')}`,
              message: err.message,
            });
          });
        }
      }
    }
    
    if (errors.length > 0) {
      logger.warn({ validationErrors: errors }, 'Validasi gagal');
      
      return res.status(400).json({
        success: false,
        message: 'Validasi gagal',
        errors,
      });
    }
    
    next();
  };
}

/**
 * Validasi UUID parameter
 * @param {string} paramName - Nama parameter
 */
export function validateUUID(paramName = 'id') {
  return (req, res, next) => {
    const value = req.params[paramName];
    
    if (!value) {
      return next();
    }
    
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    
    if (!uuidRegex.test(value)) {
      return res.status(400).json({
        success: false,
        message: `${paramName} harus berupa UUID yang valid`,
      });
    }
    
    next();
  };
}

export default {
  validate,
  validateMultiple,
  validateUUID,
};
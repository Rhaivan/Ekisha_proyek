/**
 * Crypto utilities
 * Fungsi untuk hash, generate token, dll
 */
import crypto from 'crypto';
import env from '../config/env.js';

/**
 * Hash string dengan SHA-256
 * @param {string} input
 * @returns {Promise<string>}
 */
export async function hashToken(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

/**
 * Generate random token
 * @param {number} length - Length dalam bytes (default 32)
 * @returns {string}
 */
export function generateResetToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Hash IP address untuk privasi
 * @param {string} ip
 * @returns {string}
 */
export function hashIpAddress(ip) {
  if (!ip) return null;
  
  // Hash dengan salt
  const hash = crypto
    .createHash('sha256')
    .update(ip + env.COOKIE_SECRET)
    .digest('hex');
  
  // Return 16 karakter pertama
  return hash.substring(0, 16);
}

/**
 * Generate random string
 * @param {number} length
 * @returns {string}
 */
export function generateRandomString(length = 32) {
  return crypto.randomBytes(length).toString('base64url');
}

/**
 * Constant-time string comparison
 * Mencegah timing attacks
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function safeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }
  
  if (a.length !== b.length) {
    return false;
  }
  
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/**
 * Sanitasi data sensitif sebelum log
 * @param {object} data
 * @returns {object}
 */
export function sanitizeForLog(data) {
  if (!data || typeof data !== 'object') {
    return data;
  }
  
  const sanitized = { ...data };
  
  const sensitiveFields = [
    'password',
    'passwordHash',
    'token',
    'refreshToken',
    'accessToken',
    'cookie',
    'authorization',
  ];
  
  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  }
  
  return sanitized;
}

export default {
  hashToken,
  generateResetToken,
  hashIpAddress,
  generateRandomString,
  safeCompare,
  sanitizeForLog,
};
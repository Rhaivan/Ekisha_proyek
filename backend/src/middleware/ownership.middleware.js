/**
 * Ownership Middleware
 * Pastikan user hanya bisa mengakses data miliknya sendiri
 */
import prisma from '../config/database.js';

/**
 * Cek kepemilikan resource berdasarkan userId di path
 * @param {string} userIdParam - Nama parameter di path (default: 'userId')
 */
export function checkOwnership(userIdParam = 'userId') {
  return async (req, res, next) => {
    try {
      const targetUserId = req.params[userIdParam];
      
      if (!targetUserId) {
        return res.status(400).json({
          success: false,
          message: 'User ID tidak ditemukan',
        });
      }
      
      // Admin bisa akses semua
      if (req.user.role === 'ADMIN') {
        return next();
      }
      
      // User biasa hanya bisa akses data sendiri
      if (req.user.id !== targetUserId) {
        return res.status(403).json({
          success: false,
          message: 'Anda tidak memiliki akses ke resource ini',
        });
      }
      
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan server',
      });
    }
  };
}

/**
 * Cek kepemilikan resource berdasarkan ID di body/query
 * @param {string} field - Nama field yang berisi userId
 * @param {string} source - 'body' atau 'query'
 */
export function checkOwnershipByField(field, source = 'body') {
  return async (req, res, next) => {
    try {
      const targetUserId = source === 'body' ? req.body[field] : req.query[field];
      
      if (!targetUserId) {
        return next(); // Field tidak ada, lanjutkan
      }
      
      // Admin bisa akses semua
      if (req.user.role === 'ADMIN') {
        return next();
      }
      
      // User biasa hanya bisa akses data sendiri
      if (req.user.id !== targetUserId) {
        return res.status(403).json({
          success: false,
          message: 'Anda tidak memiliki akses ke resource ini',
        });
      }
      
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan server',
      });
    }
  };
}

/**
 * Cek kepemilikan resource berdasarkan ID resource
 * @param {string} model - Nama model Prisma
 * @param {string} idParam - Nama parameter ID di path
 * @param {string} userIdField - Nama field userId di model
 */
export function checkResourceOwnership(model, idParam = 'id', userIdField = 'userId') {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[idParam];
      
      if (!resourceId) {
        return next();
      }
      
      // Admin bisa akses semua
      if (req.user.role === 'ADMIN') {
        return next();
      }
      
      // Cek resource ada dan milik user
      const resource = await prisma[model].findUnique({
        where: { id: resourceId },
        select: { [userIdField]: true },
      });
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Resource tidak ditemukan',
        });
      }
      
      if (resource[userIdField] !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Anda tidak memiliki akses ke resource ini',
        });
      }
      
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan server',
      });
    }
  };
}

export default {
  checkOwnership,
  checkOwnershipByField,
  checkResourceOwnership,
};
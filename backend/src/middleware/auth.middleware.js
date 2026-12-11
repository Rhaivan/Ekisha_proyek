/**
 * Authentication Middleware
 * Verifikasi JWT access token dari header Authorization
 */
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import prisma from '../config/database.js';
import logger from '../config/logger.js';

/**
 * Verifikasi access token
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token autentikasi tidak ditemukan',
      });
    }
    
    const token = authHeader.substring(7);
    
    // Verifikasi token
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    
    // Ambil user dari database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        level: true,
        xp: true,
        streak: true,
      },
    });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User tidak ditemukan',
      });
    }
    
    // Cek status user
    if (user.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        message: 'Akun tidak aktif',
      });
    }
    
    // Attach user ke request
    req.user = user;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token kedaluwarsa',
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token tidak valid',
      });
    }
    
    logger.error({ err: error }, 'Error autentikasi');
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
}

/**
 * Verifikasi refresh token dari cookie
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
export async function authenticateRefresh(req, res, next) {
  try {
    const refreshToken = req.cookies?.refreshToken;
    
    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token tidak ditemukan',
      });
    }
    
    // Verifikasi token
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    
    // Cek apakah token ada di database dan belum kedaluwarsa
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { tokenHash: decoded.tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            status: true,
          },
        },
      },
    });
    
    if (!tokenRecord) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token tidak valid',
      });
    }
    
    if (tokenRecord.expiresAt < new Date()) {
      // Hapus token kedaluwarsa
      await prisma.refreshToken.delete({
        where: { id: tokenRecord.id },
      });
      
      return res.status(401).json({
        success: false,
        message: 'Refresh token kedaluwarsa',
      });
    }
    
    // Cek status user
    if (tokenRecord.user.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        message: 'Akun tidak aktif',
      });
    }
    
    // Attach user dan token record ke request
    req.user = tokenRecord.user;
    req.refreshTokenRecord = tokenRecord;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Refresh token kedaluwarsa',
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Refresh token tidak valid',
      });
    }
    
    logger.error({ err: error }, 'Error refresh token');
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server',
    });
  }
}

/**
 * Optional authentication
 * Tidak gagal jika tidak ada token, tapi attach user jika ada
 */
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    
    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
      },
    });
    
    if (user && user.status === 'ACTIVE') {
      req.user = user;
    }
    
    next();
  } catch (error) {
    // Token tidak valid, lanjutkan tanpa user
    next();
  }
}

export default {
  authenticate,
  authenticateRefresh,
  optionalAuth,
};
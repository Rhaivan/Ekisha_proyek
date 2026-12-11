/**
 * Authentication Service
 * Handle registrasi, login, refresh token, reset password
 */
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database.js';
import env from '../config/env.js';
import logger from '../config/logger.js';
import { hashToken, generateResetToken } from '../utils/crypto.js';
import { AppError } from '../middleware/errorHandler.middleware.js';

/**
 * Register user baru
 * @param {object} data - { email, name, password }
 * @returns {Promise<object>}
 */
export async function register({ email, name, password }) {
  // Cek email sudah terdaftar
  const existingUser = await prisma.user.findUnique({
    where: { emailNormalized: email.toLowerCase() },
  });
  
  if (existingUser) {
    // Pesan generik untuk mencegah enumerasi
    throw new AppError('Registrasi berhasil, silakan cek email untuk verifikasi', 200);
  }
  
  // Hash password
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });
  
  // Buat user
  const user = await prisma.user.create({
    data: {
      email,
      emailNormalized: email.toLowerCase(),
      name,
      passwordHash,
      role: 'USER',
      status: 'ACTIVE',
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });
  
  logger.info({ userId: user.id }, 'User baru terdaftar');
  
  return user;
}

/**
 * Login user
 * @param {object} data - { email, password, ipAddress, userAgent }
 * @returns {Promise<object>}
 */
export async function login({ email, password, ipAddress, userAgent }) {
  // Cari user
  const user = await prisma.user.findUnique({
    where: { emailNormalized: email.toLowerCase() },
  });
  
  // Cek akun terkunci
  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    const minutesLeft = Math.ceil((user.lockedUntil - new Date()) / 60000);
    throw new AppError(`Akun terkunci, coba lagi dalam ${minutesLeft} menit`, 429);
  }
  
  // Verifikasi password (gunakan constant-time comparison)
  const validPassword = user 
    ? await argon2.verify(user.passwordHash, password)
    : false;
  
  if (!user || !validPassword) {
    // Increment failed attempts jika user ada
    if (user) {
      const failedAttempts = user.failedLoginAttempts + 1;
      let lockedUntil = null;
      
      if (failedAttempts >= env.MAX_LOGIN_ATTEMPTS) {
        // Lockout progresif: 1, 5, 15 menit
        const lockoutMultiplier = Math.min(3, Math.floor(failedAttempts / env.MAX_LOGIN_ATTEMPTS));
        lockedUntil = new Date(Date.now() + lockoutMultiplier * env.LOGIN_LOCKOUT_BASE_MINUTES * 60000);
        
        logger.warn({ userId: user.id, failedAttempts }, 'Akun terkunci karena gagal login berulang');
      }
      
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: failedAttempts,
          lockedUntil,
        },
      });
    }
    
    // Pesan generik untuk mencegah enumerasi
    throw new AppError('Email atau password salah', 401);
  }
  
  // Cek status user
  if (user.status !== 'ACTIVE') {
    throw new AppError('Akun tidak aktif', 403);
  }
  
  // Reset failed attempts
  if (user.failedLoginAttempts > 0) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }
  
  // Generate tokens
  const accessToken = generateAccessToken(user.id);
  const refreshToken = await generateRefreshToken(user.id, ipAddress, userAgent);
  
  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastActiveDate: new Date() },
  });
  
  logger.info({ userId: user.id }, 'User login berhasil');
  
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      level: user.level,
      xp: user.xp,
      streak: user.streak,
      onboardingComplete: user.onboardingComplete,
    },
    accessToken,
    refreshToken: refreshToken.token,
  };
}

/**
 * Generate access token
 * @param {string} userId
 * @returns {string}
 */
export function generateAccessToken(userId) {
  return jwt.sign(
    { userId, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
}

/**
 * Generate refresh token
 * @param {string} userId
 * @param {string} ipAddress
 * @param {string} userAgent
 * @returns {Promise<object>}
 */
export async function generateRefreshToken(userId, ipAddress, userAgent) {
  const token = uuidv4();
  const tokenHash = await hashToken(token);
  
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + env.JWT_REFRESH_EXPIRES_DAYS);
  
  // Simpan refresh token
  const refreshTokenRecord = await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      deviceInfo: {
        userAgent,
        ipAddress,
      },
      ipAddress,
      expiresAt,
    },
  });
  
  // Generate JWT
  const jwtToken = jwt.sign(
    { userId, tokenHash, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    { expiresIn: `${env.JWT_REFRESH_EXPIRES_DAYS}d` }
  );
  
  return {
    token: jwtToken,
    expiresAt,
    id: refreshTokenRecord.id,
  };
}

/**
 * Refresh access token
 * @param {string} refreshToken
 * @param {string} ipAddress
 * @param {string} userAgent
 * @returns {Promise<object>}
 */
export async function refreshAccessToken(refreshToken, ipAddress, userAgent) {
  // Verifikasi JWT
  const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  
  // Cari token record
  const tokenRecord = await prisma.refreshToken.findUnique({
    where: { tokenHash: decoded.tokenHash },
    include: { user: true },
  });
  
  if (!tokenRecord) {
    throw new AppError('Refresh token tidak valid', 401);
  }
  
  if (tokenRecord.expiresAt < new Date()) {
    // Hapus token kedaluwarsa
    await prisma.refreshToken.delete({
      where: { id: tokenRecord.id },
    });
    throw new AppError('Refresh token kedaluwarsa', 401);
  }
  
  if (tokenRecord.user.status !== 'ACTIVE') {
    throw new AppError('Akun tidak aktif', 403);
  }
  
  // Rotasi token: hapus yang lama, buat yang baru
  await prisma.refreshToken.delete({
    where: { id: tokenRecord.id },
  });
  
  const newAccessToken = generateAccessToken(tokenRecord.userId);
  const newRefreshToken = await generateRefreshToken(tokenRecord.userId, ipAddress, userAgent);
  
  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken.token,
  };
}

/**
 * Logout: hapus refresh token
 * @param {string} refreshToken
 * @returns {Promise<void>}
 */
export async function logout(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    
    await prisma.refreshToken.deleteMany({
      where: { tokenHash: decoded.tokenHash },
    });
    
    logger.info({ userId: decoded.userId }, 'User logout');
  } catch (error) {
    // Token tidak valid, abaikan
    logger.warn('Logout dengan token tidak valid');
  }
}

/**
 * Logout dari semua perangkat
 * @param {string} userId
 * @returns {Promise<void>}
 */
export async function logoutAllDevices(userId) {
  await prisma.refreshToken.deleteMany({
    where: { userId },
  });
  
  logger.info({ userId }, 'User logout dari semua perangkat');
}

/**
 * Forgot password: generate reset token
 * @param {string} email
 * @returns {Promise<string>}
 */
export async function forgotPassword(email) {
  const user = await prisma.user.findUnique({
    where: { emailNormalized: email.toLowerCase() },
  });
  
  // Pesan generik untuk mencegah enumerasi
  if (!user) {
    return 'Jika email terdaftar, link reset password akan dikirim';
  }
  
  // Generate reset token
  const resetToken = generateResetToken();
  const resetTokenHash = await hashToken(resetToken);
  
  // Simpan token (expires in 15 minutes)
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  
  // Dalam produksi, kirim email dengan link reset
  // Untuk sekarang, simpan di database
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: resetTokenHash,
      passwordResetExpires: expiresAt,
    },
  });
  
  logger.info({ userId: user.id }, 'Reset password diminta');
  
  // Return token untuk development (dalam produksi, kirim via email)
  if (env.NODE_ENV === 'development') {
    return resetToken;
  }
  
  return 'Jika email terdaftar, link reset password akan dikirim';
}

/**
 * Reset password dengan token
 * @param {string} token
 * @param {string} newPassword
 * @returns {Promise<void>}
 */
export async function resetPassword(token, newPassword) {
  const tokenHash = await hashToken(token);
  
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: tokenHash,
      passwordResetExpires: { gt: new Date() },
    },
  });
  
  if (!user) {
    throw new AppError('Token tidak valid atau kedaluwarsa', 400);
  }
  
  // Hash password baru
  const passwordHash = await argon2.hash(newPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });
  
  // Update password dan hapus token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpires: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });
  
  // Logout dari semua perangkat
  await logoutAllDevices(user.id);
  
  logger.info({ userId: user.id }, 'Password berhasil direset');
}

/**
 * Get user sessions
 * @param {string} userId
 * @returns {Promise<Array>}
 */
export async function getSessions(userId) {
  const sessions = await prisma.refreshToken.findMany({
    where: {
      userId,
      expiresAt: { gt: new Date() },
    },
    select: {
      id: true,
      deviceInfo: true,
      createdAt: true,
      expiresAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  
  return sessions.map((session) => ({
    id: session.id,
    device: session.deviceInfo?.userAgent || 'Unknown',
    ip: session.deviceInfo?.ipAddress || 'Unknown',
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
  }));
}

/**
 * Revoke session
 * @param {string} userId
 * @param {string} sessionId
 * @returns {Promise<void>}
 */
export async function revokeSession(userId, sessionId) {
  await prisma.refreshToken.deleteMany({
    where: {
      id: sessionId,
      userId,
    },
  });
  
  logger.info({ userId, sessionId }, 'Session dicabut');
}

export default {
  register,
  login,
  refreshAccessToken,
  logout,
  logoutAllDevices,
  forgotPassword,
  resetPassword,
  getSessions,
  revokeSession,
};
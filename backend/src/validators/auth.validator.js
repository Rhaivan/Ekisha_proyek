/**
 * Validasi input untuk endpoint autentikasi
 * Menggunakan Zod dengan custom refinement untuk regex
 */
import { z } from 'zod';
import { isValidEmail, isValidDisplayName, isValidPassword } from './regex.js';
import { passwordPolicy } from '../security/passwordPolicy.js';

/**
 * Schema registrasi user
 */
export const registerSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Format email tidak valid')
      .max(254, 'Email terlalu panjang')
      .transform((val) => val.toLowerCase().trim())
      .refine((val) => isValidEmail(val), 'Format email tidak valid'),
    
    name: z
      .string()
      .min(1, 'Nama wajib diisi')
      .max(50, 'Nama terlalu panjang')
      .refine((val) => isValidDisplayName(val), 'Nama hanya boleh berisi huruf, spasi, apostrof, dan tanda hubung'),
    
    password: z
      .string()
      .min(10, 'Password minimal 10 karakter')
      .max(128, 'Password terlalu panjang')
      .refine((val) => passwordPolicy.validate(val), {
        message: passwordPolicy.getErrorMessage(),
      }),
  }),
});

/**
 * Schema login
 */
export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Format email tidak valid')
      .max(254, 'Email terlalu panjang')
      .transform((val) => val.toLowerCase().trim()),
    
    password: z
      .string()
      .min(1, 'Password wajib diisi')
      .max(128, 'Password terlalu panjang'),
  }),
});

/**
 * Schema refresh token
 */
export const refreshSchema = z.object({
  cookies: z.object({
    refreshToken: z.string().min(1, 'Refresh token wajib ada'),
  }),
});

/**
 * Schema forgot password
 */
export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Format email tidak valid')
      .max(254, 'Email terlalu panjang')
      .transform((val) => val.toLowerCase().trim()),
  }),
});

/**
 * Schema reset password
 */
export const resetPasswordSchema = z.object({
  body: z.object({
    token: z
      .string()
      .min(1, 'Token wajib diisi')
      .max(256, 'Token terlalu panjang'),
    
    newPassword: z
      .string()
      .min(10, 'Password minimal 10 karakter')
      .max(128, 'Password terlalu panjang')
      .refine((val) => passwordPolicy.validate(val), {
        message: passwordPolicy.getErrorMessage(),
      }),
  }),
});

/**
 * Schema update profile
 */
export const updateProfileSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(1, 'Nama wajib diisi')
      .max(50, 'Nama terlalu panjang')
      .refine((val) => isValidDisplayName(val), 'Nama tidak valid')
      .optional(),
    
    currentPassword: z
      .string()
      .min(1, 'Password saat ini wajib diisi')
      .optional(),
    
    newPassword: z
      .string()
      .min(10, 'Password baru minimal 10 karakter')
      .max(128, 'Password terlalu panjang')
      .refine((val) => passwordPolicy.validate(val), {
        message: passwordPolicy.getErrorMessage(),
      })
      .optional(),
  }).refine(
    (data) => {
      // Jika mengubah password, currentPassword wajib ada
      if (data.newPassword && !data.currentPassword) return false;
      return true;
    },
    {
      message: 'Password saat ini wajib diisi untuk mengubah password',
      path: ['currentPassword'],
    }
  ),
});

export default {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
};
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
    // server
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3018),
    API_VERSION: z.string().default('v1'),

    // database
    DATABASE_URL: z.string().url(),
    DATABASE_URL_TEST: z.string().url().optional(),
    
    // jwt
    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_EXPIRES_DAYS: z.coerce.number().int().positive().default(7)

    // admin seed
    ADMIN_EMAIL: z.string().email(),
    ADMIN_PASSWORD: z.string().min(10),
    ADMIN_NAME: z.string().min(1),

    // security
    BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),
    MAX_LOGIN_ATTEMPTS: z.coerce.number().int().positive().default(5),
    LOGIN_LOCKOUT_BASE_MINUTES: z.coerce.number().int().positive().default(1),

    // Cors
    CORS_ORIGIN: z.string().url().default('http://localhost:5173'),

    // file upload
    UPLOAD_DIR: z.string().default('./uploads'),
    MAX_FILE_SIZE_MB: z.coerce().positive().default(10),

    // Logging
    LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),

    //Session
    COOKIE_SECRET: z.string().min(32),
});

function parseEnv () {
    try {
        return envSchema.parse(process.env);
    } catch (error) {
        console.error('Validasi environment variable gagal');
        console.error(error.errors);
        process.exit(1);
    }
}

export const env = parseEnv();
export default env;
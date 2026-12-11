import { PrismaClient } from '@prisma/client';
import  env from './env.js'
import logger from './logger.js';

const globalForPrisma = globalThis;

function createPrismaClient () {
    const client = new PrismaClient ({
        log: env.NODE_ENV === "development"
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
        datasources: {
            db : {
                url: env.NODE_ENV === 'test' ? env.DATABASE_URL_TEST : env.DATABASE_URL,
            },
        },
    });
    return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

export async function  testConnection() {
    try {
        await prisma.$queryRaw`SELECT 1`;
        logger.info('Koneksi database berhasil');
        return true;
    } catch (error) {
        logger.error({ err: error }, 'Koneksi database gagal');
        throw error;
    }
}
export async  function disconnectDatabase () {
    await prisma.$disconnect();
    logger.info('Database connection clossed');
}

export default prisma;
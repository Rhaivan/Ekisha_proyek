/**
 * Audit Service
 * Mencatat semua aksi admin dan peristiwa keamanan
 */
import prisma from '../config/database.js';
import logger from '../config/logger.js';

/**
 * Catat audit log
 * @param {object} data
 * @param {string} data.actorId - ID user yang melakukan aksi
 * @param {string} data.action - CREATE, UPDATE, DELETE, dll
 * @param {string} data.targetType - Tipe resource (user, materi, dll)
 * @param {string} data.targetId - ID resource
 * @param {object} data.dataBefore - Data sebelum perubahan
 * @param {object} data.dataAfter - Data setelah perubahan
 * @param {string} data.ipAddress - IP address
 * @param {string} data.userAgent - User agent
 */
export async function log({
  actorId,
  action,
  targetType,
  targetId,
  dataBefore,
  dataAfter,
  ipAddress,
  userAgent,
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId,
        action,
        targetType,
        targetId,
        dataBefore: dataBefore || undefined,
        dataAfter: dataAfter || undefined,
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    logger.error({ err: error }, 'Gagal mencatat audit log');
  }
}

/**
 * Get audit logs dengan filter dan pagination
 * @param {object} filters
 * @param {string} filters.actorId
 * @param {string} filters.action
 * @param {string} filters.targetType
 * @param {Date} filters.startDate
 * @param {Date} filters.endDate
 * @param {number} page
 * @param {number} limit
 * @returns {Promise<object>}
 */
export async function getLogs(filters = {}, page = 1, limit = 50) {
  const where = {};
  
  if (filters.actorId) {
    where.actorId = filters.actorId;
  }
  
  if (filters.action) {
    where.action = filters.action;
  }
  
  if (filters.targetType) {
    where.targetType = filters.targetType;
  }
  
  if (filters.startDate || filters.endDate) {
    where.createdAt = {};
    if (filters.startDate) {
      where.createdAt.gte = filters.startDate;
    }
    if (filters.endDate) {
      where.createdAt.lte = filters.endDate;
    }
  }
  
  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);
  
  return {
    data: logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Export audit logs ke CSV
 * @param {object} filters
 * @returns {Promise<string>}
 */
export async function exportToCSV(filters = {}) {
  const logs = await prisma.auditLog.findMany({
    where: filters,
    include: {
      actor: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  
  const headers = [
    'ID',
    'Actor',
    'Email',
    'Action',
    'Target Type',
    'Target ID',
    'IP Address',
    'Created At',
  ];
  
  const rows = logs.map((log) => [
    log.id,
    log.actor?.name || 'System',
    log.actor?.email || '-',
    log.action,
    log.targetType,
    log.targetId || '-',
    log.ipAddress || '-',
    log.createdAt.toISOString(),
  ]);
  
  const csv = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');
  
  return csv;
}

/**
 * Get audit statistics
 * @param {Date} startDate
 * @param {Date} endDate
 * @returns {Promise<object>}
 */
export async function getStatistics(startDate, endDate) {
  const where = {
    createdAt: {
      gte: startDate,
      lte: endDate,
    },
  };
  
  const [total, byAction, byActor] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.groupBy({
      by: ['action'],
      where,
      _count: true,
    }),
    prisma.auditLog.groupBy({
      by: ['actorId'],
      where,
      _count: true,
    }),
  ]);
  
  return {
    total,
    byAction: byAction.map((item) => ({
      action: item.action,
      count: item._count,
    })),
    byActor: byActor.map((item) => ({
      actorId: item.actorId,
      count: item._count,
    })),
  };
}

export default {
  log,
  getLogs,
  exportToCSV,
  getStatistics,
};
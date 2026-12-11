/**
 * SRS (Spaced Repetition System) Service
 * Implementasi algoritma SM-2 untuk flashcard
 */
import prisma from '../config/database.js';
import logger from '../config/logger.js';

/**
 * Hitung interval berikutnya berdasarkan grade
 * Algoritma SM-2 yang dimodifikasi
 * @param {object} currentItem - SRS item saat ini
 * @param {number} grade - Grade (0: again, 1: hard, 2: good, 3: easy)
 * @returns {object} - { intervalDays, repetitions, easeFactor, dueAt }
 */
export function calculateNextReview(currentItem, grade) {
  let { intervalDays, repetitions, easeFactor } = currentItem;
  
  // Default values
  intervalDays = intervalDays || 0;
  repetitions = repetitions || 0;
  easeFactor = easeFactor || 2.5;
  
  const now = new Date();
  let dueAt;
  
  if (grade === 0) {
    // Again: ulang dalam 10 menit
    intervalDays = 0;
    repetitions = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    dueAt = new Date(now.getTime() + 10 * 60 * 1000);
  } else if (grade === 1) {
    // Hard: ulang dalam 1 hari (jika interval < 1) atau interval * 1.2
    if (intervalDays < 1) {
      intervalDays = 1;
    } else {
      intervalDays = Math.max(1, intervalDays * 1.2);
    }
    repetitions += 1;
    easeFactor = Math.max(1.3, easeFactor - 0.15);
    dueAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  } else if (grade === 2) {
    // Good: interval normal
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
    dueAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  } else {
    // Easy: interval lebih panjang
    if (repetitions === 0) {
      intervalDays = 4;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor * 1.3);
    }
    repetitions += 1;
    easeFactor = Math.min(3.0, easeFactor + 0.15);
    dueAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  }
  
  return {
    intervalDays,
    repetitions,
    easeFactor,
    dueAt,
  };
}

/**
 * Update SRS item setelah review
 * @param {string} userId
 * @param {string} itemType - 'FLASHCARD', 'KANJI', 'KOSAKATA', 'TATA_BAHASA'
 * @param {string} itemId
 * @param {number} grade - 0-3
 * @returns {Promise<object>}
 */
export async function reviewItem(userId, itemType, itemId, grade) {
  // Validasi grade
  if (grade < 0 || grade > 3) {
    throw new Error('Grade harus antara 0 dan 3');
  }
  
  // Cari atau buat SRS item
  let srsItem = await prisma.srsItem.findUnique({
    where: {
      userId_itemType_itemId: {
        userId,
        itemType,
        itemId,
      },
    },
  });
  
  if (!srsItem) {
    // Buat item baru
    srsItem = await prisma.srsItem.create({
      data: {
        userId,
        itemType,
        itemId,
        intervalDays: 0,
        repetitions: 0,
        easeFactor: 2.5,
        lapses: 0,
        dueAt: new Date(),
      },
    });
  }
  
  // Hitung review berikutnya
  const nextReview = calculateNextReview(srsItem, grade);
  
  // Update item
  const updatedItem = await prisma.srsItem.update({
    where: { id: srsItem.id },
    data: {
      ...nextReview,
      lastGrade: grade.toString(),
      lapses: grade === 0 ? srsItem.lapses + 1 : srsItem.lapses,
    },
  });
  
  logger.debug({ userId, itemType, itemId, grade }, 'SRS item di-review');
  
  return updatedItem;
}

/**
 * Get due items untuk user
 * @param {string} userId
 * @param {string} itemType - Optional filter
 * @param {number} limit - Maximum items
 * @returns {Promise<Array>}
 */
export async function getDueItems(userId, itemType = null, limit = 20) {
  const where = {
    userId,
    dueAt: { lte: new Date() },
  };
  
  if (itemType) {
    where.itemType = itemType;
  }
  
  const items = await prisma.srsItem.findMany({
    where,
    orderBy: [
      { dueAt: 'asc' },
      { lapses: 'desc' },
    ],
    take: limit,
  });
  
  return items;
}

/**
 * Get SRS statistics untuk user
 * @param {string} userId
 * @returns {Promise<object>}
 */
export async function getStatistics(userId) {
  const now = new Date();
  
  const [total, due, reviewed, newItems] = await Promise.all([
    prisma.srsItem.count({
      where: { userId },
    }),
    prisma.srsItem.count({
      where: {
        userId,
        dueAt: { lte: now },
      },
    }),
    prisma.srsItem.count({
      where: {
        userId,
        repetitions: { gt: 0 },
      },
    }),
    prisma.srsItem.count({
      where: {
        userId,
        repetitions: 0,
      },
    }),
  ]);
  
  // Forecast untuk 7 hari ke depan
  const forecast = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() + i);
    date.setHours(23, 59, 59, 999);
    
    const count = await prisma.srsItem.count({
      where: {
        userId,
        dueAt: {
          gte: i === 0 ? now : new Date(new Date().setHours(0, 0, 0, 0)),
          lte: date,
        },
      },
    });
    
    forecast.push({
      date: date.toISOString().split('T')[0],
      count,
    });
  }
  
  return {
    total,
    due,
    reviewed,
    new: newItems,
    forecast,
  };
}

/**
 * Reset SRS item (ulang dari awal)
 * @param {string} userId
 * @param {string} itemType
 * @param {string} itemId
 * @returns {Promise<object>}
 */
export async function resetItem(userId, itemType, itemId) {
  const updated = await prisma.srsItem.updateMany({
    where: {
      userId,
      itemType,
      itemId,
    },
    data: {
      intervalDays: 0,
      repetitions: 0,
      easeFactor: 2.5,
      lapses: 0,
      dueAt: new Date(),
      lastGrade: null,
    },
  });
  
  logger.info({ userId, itemType, itemId }, 'SRS item di-reset');
  
  return updated;
}

export default {
  calculateNextReview,
  reviewItem,
  getDueItems,
  getStatistics,
  resetItem,
};
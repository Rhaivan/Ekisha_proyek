/**
 * Security Scanner Middleware
 * Memeriksa input untuk pola serangan umum
 * Teks Jepang dan kalimat normal TIDAK boleh ter-flag
 */
import logger from '../config/logger.js';
import prisma from '../config/database.js';
import { hashIpAddress } from '../utils/crypto.js';

// ==================== PATTERNA SERANGAN ====================

/**
 * Pattern SQL Injection
 * Mencari keyword SQL berbahaya dalam konteks yang mencurigakan
 */
const SQL_INJECTION_PATTERNS = [
  // UNION SELECT
  /union\s+(all\s+)?select/i,
  // OR 1=1 dan variasi
  /\bor\b\s+\d+\s*=\s*\d+/i,
  /\bor\b\s+'[^']*'\s*=\s*'[^']*'/i,
  // Komentar SQL
  /--\s|\/\*[\s\S]*?\*\//,
  // DROP, TRUNCATE, DELETE dengan konteks berbahaya
  /;\s*(drop|truncate|delete|insert|update)\s+/i,
  // SLEEP dan benchmark
  /sleep\s*\(\s*\d+\s*\)/i,
  /benchmark\s*\(/i,
  // pg_sleep khusus PostgreSQL
  /pg_sleep\s*\(/i,
];

/**
 * Pattern XSS (Cross-Site Scripting)
 */
const XSS_PATTERNS = [
  // Script tags
  /<script[\s>]/i,
  /<\/script>/i,
  // Event handlers
  /\bon\w+\s*=\s*["'][^"']*["']/i,
  /\bon\w+\s*=\s*[^\s>]+/i,
  // JavaScript protocol
  /javascript\s*:/i,
  /vbscript\s*:/i,
  // Iframe dan object berbahaya
  /<iframe[\s>]/i,
  /<object[\s>]/i,
  /<embed[\s>]/i,
  // Data URI dengan HTML
  /data\s*:\s*text\/html/i,
];

/**
 * Pattern Path Traversal
 */
const PATH_TRAVERSAL_PATTERNS = [
  /\.\.[\/\\]/,
  /\.\.%2[fF]/,
  /%2[eE]%2[eE][\/\\]/,
  /%2[eE]%2[eE]%2[fF]/,
];

/**
 * Pattern Command Injection
 */
const COMMAND_INJECTION_PATTERNS = [
  /;\s*[|&`$]/,
  /\|\s*\w+/,
  /&&\s*\w+/,
  /`\$\([^)]+\)`/,
];

/**
 * Pattern NoSQL Injection
 */
const NOSQL_INJECTION_PATTERNS = [
  /\$ne\s*:/,
  /\$gt\s*:/,
  /\$lt\s*:/,
  /\$where\s*:/,
  /\$regex\s*:/,
];

/**
 * Pattern Prototype Pollution
 */
const PROTOTYPE_POLLUTION_PATTERNS = [
  /__proto__/,
  /constructor\s*\[\s*["']prototype["']\s*\]/,
];

/**
 * Pattern CRLF Injection
 */
const CRLF_PATTERNS = [
  /%0[dD]%0[aA]/,
  /\r\n/,
];

/**
 * Pattern Null Byte
 */
const NULL_BYTE_PATTERNS = [
  /%00/,
  /\0/,
];

// ==================== KATEGORI ====================

const CATEGORIES = {
  SQL_INJECTION: {
    name: 'SQL Injection',
    patterns: SQL_INJECTION_PATTERNS,
    severity: 'KRITIS',
  },
  XSS: {
    name: 'XSS',
    patterns: XSS_PATTERNS,
    severity: 'TINGGI',
  },
  PATH_TRAVERSAL: {
    name: 'Path Traversal',
    patterns: PATH_TRAVERSAL_PATTERNS,
    severity: 'TINGGI',
  },
  COMMAND_INJECTION: {
    name: 'Command Injection',
    patterns: COMMAND_INJECTION_PATTERNS,
    severity: 'KRITIS',
  },
  NOSQL_INJECTION: {
    name: 'NoSQL Injection',
    patterns: NOSQL_INJECTION_PATTERNS,
    severity: 'TINGGI',
  },
  PROTOTYPE_POLLUTION: {
    name: 'Prototype Pollution',
    patterns: PROTOTYPE_POLLUTION_PATTERNS,
    severity: 'SEDANG',
  },
  CRLF_INJECTION: {
    name: 'CRLF Injection',
    patterns: CRLF_PATTERNS,
    severity: 'SEDANG',
  },
  NULL_BYTE: {
    name: 'Null Byte',
    patterns: NULL_BYTE_PATTERNS,
    severity: 'SEDANG',
  },
};

// ==================== HELPER FUNCTIONS ====================

/**
 * Sanitasi input untuk disimpan (potong dan escape)
 * @param {any} input
 * @param {number} maxLength
 * @returns {string}
 */
function sanitizeForStorage(input, maxLength = 500) {
  if (typeof input === 'string') {
    return input.substring(0, maxLength);
  }
  try {
    const json = JSON.stringify(input);
    return json.substring(0, maxLength);
  } catch {
    return String(input).substring(0, maxLength);
  }
}

/**
 * Periksa string terhadap pattern
 * @param {string} value
 * @param {RegExp[]} patterns
 * @returns {boolean}
 */
function matchesPatterns(value, patterns) {
  if (!value || typeof value !== 'string') return false;
  return patterns.some((pattern) => pattern.test(value));
}

/**
 * Periksa objek secara rekursif
 * @param {any} obj
 * @param {RegExp[]} patterns
 * @param {string[]} findings
 * @param {string} path
 */
function scanObject(obj, patterns, findings, path = '') {
  if (!obj || typeof obj !== 'object') return;
  
  for (const [key, value] of Object.entries(obj)) {
    const currentPath = path ? `${path}.${key}` : key;
    
    if (typeof value === 'string') {
      if (matchesPatterns(value, patterns)) {
        findings.push({ path: currentPath, value: value.substring(0, 100) });
      }
    } else if (typeof value === 'object' && value !== null) {
      scanObject(value, patterns, findings, currentPath);
    }
  }
}

// ==================== MIDDLEWARE ====================

/**
 * Security Scanner Middleware
 * Memeriksa semua input untuk pola serangan
 */
export function securityScanner(req, res, next) {
  const findings = [];
  const userId = req.user?.id;
  const ipAddress = hashIpAddress(req.ip);
  
  // Scan semua kategori
  for (const [categoryKey, category] of Object.entries(CATEGORIES)) {
    const categoryFindings = [];
    
    // Scan body
    if (req.body) {
      scanObject(req.body, category.patterns, categoryFindings, 'body');
    }
    
    // Scan query
    if (req.query) {
      scanObject(req.query, category.patterns, categoryFindings, 'query');
    }
    
    // Scan params
    if (req.params) {
      scanObject(req.params, category.patterns, categoryFindings, 'params');
    }
    
    // Scan headers (kecuali yang umum)
    const suspiciousHeaders = {
      'user-agent': req.headers['user-agent'],
      'referer': req.headers['referer'],
      'x-forwarded-for': req.headers['x-forwarded-for'],
    };
    scanObject(suspiciousHeaders, category.patterns, categoryFindings, 'headers');
    
    // Jika ada temuan, catat
    if (categoryFindings.length > 0) {
      findings.push({
        category: categoryKey,
        severity: category.severity,
        findings: categoryFindings,
      });
    }
  }
  
  // Jika ada temuan, proses
  if (findings.length > 0) {
    // Log ke database
    logSecurityFlags(findings, userId, ipAddress, req.originalUrl).catch((err) => {
      logger.error({ err }, 'Gagal menyimpan security flags');
    });
    
    // Hitung skor risiko
    const riskScore = calculateRiskScore(findings);
    
    // Tindakan berdasarkan skor
    if (riskScore >= 100) {
      // Kritis: blokir sementara
      blockEntity(ipAddress, userId, 'Blokir otomatis: skor risiko kritis').catch((err) => {
        logger.error({ err }, 'Gagal memblokir entity');
      });
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak',
      });
    } else if (riskScore >= 50) {
      // Tinggi: throttle ketat
      req.rateLimit = {
        windowMs: 60000,
        max: 5,
      };
      return res.status(400).json({
        success: false,
        message: 'Request tidak valid',
      });
    } else if (riskScore >= 20) {
      // Sedang: tolak
      return res.status(400).json({
        success: false,
        message: 'Request tidak valid',
      });
    }
    // Rendah: catat saja, lanjutkan
  }
  
  next();
}

/**
 * Log security flags ke database
 */
async function logSecurityFlags(findings, userId, ipAddress, endpoint) {
  const flags = findings.map((finding) => ({
    userId,
    ipAddress,
    endpoint,
    category: finding.category,
    severity: finding.severity,
    inputSnippet: { findings: finding.findings },
    status: 'BARU',
  }));
  
  await prisma.securityFlag.createMany({
    data: flags,
  });
}

/**
 * Hitung skor risiko
 */
function calculateRiskScore(findings) {
  const severityScores = {
    RENDAH: 5,
    SEDANG: 20,
    TINGGI: 50,
    KRITIS: 100,
  };
  
  return findings.reduce((score, finding) => {
    return score + (severityScores[finding.severity] || 0) * finding.findings.length;
  }, 0);
}

/**
 * Blokir entity (IP atau user)
 */
async function blockEntity(ipAddress, userId, reason) {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 1); // Blokir 1 jam
  
  // Blokir IP
  if (ipAddress) {
    await prisma.blockedEntity.upsert({
      where: { type_value: { type: 'IP', value: ipAddress } },
      update: { reason, expiresAt },
      create: { type: 'IP', value: ipAddress, reason, expiresAt },
    });
  }
  
  // Blokir user
  if (userId) {
    await prisma.user.update({
      where: { id: userId },
      data: { status: 'BLOCKED' },
    });
  }
}

export default securityScanner;
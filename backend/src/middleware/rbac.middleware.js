/**
 * Role-Based Access Control Middleware
 * Cek apakah user memiliki role yang diperlukan
 */

/**
 * Require specific role
 * @param {string|string[]} roles - Role yang diperlukan
 */
export function requireRole(roles) {
  const requiredRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autentikasi diperlukan',
      });
    }
    
    if (!requiredRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses ke resource ini',
      });
    }
    
    next();
  };
}

/**
 * Require admin role
 */
export function requireAdmin(req, res, next) {
  return requireRole('ADMIN')(req, res, next);
}

/**
 * Require user role (user atau admin)
 */
export function requireUser(req, res, next) {
  return requireRole(['USER', 'ADMIN'])(req, res, next);
}

export default {
  requireRole,
  requireAdmin,
  requireUser,
};
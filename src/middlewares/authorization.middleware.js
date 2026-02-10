import { errorResponse } from '../utils/response.util.js';

/**
 * Authorization middleware factory
 * @param {...string} allowedRoles - Roles allowed to access the route
 * @returns {Function} Express middleware
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 401, 'Authentication required.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Access denied. This action requires one of the following roles: ${allowedRoles.join(', ')}`
      );
    }

    next();
  };
};

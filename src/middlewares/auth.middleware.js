import jwt from 'jsonwebtoken';
import envConfig from '../config/env.config.js';
import { User } from '../database/index.js';
import { errorResponse } from '../utils/response.util.js';

/**
 * Authenticate JWT token and attach user to request
 */
export const authenticate = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 401, 'No token provided. Please authenticate.');
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, envConfig.jwt.secret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return errorResponse(res, 401, 'Token has expired. Please login again.');
      }
      return errorResponse(res, 401, 'Invalid token. Please authenticate.');
    }

    // Find user
    const user = await User.findById(decoded.userId);

    if (!user) {
      return errorResponse(res, 401, 'User no longer exists.');
    }

    if (!user.isActive) {
      return errorResponse(res, 403, 'Your account has been deactivated.');
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    return errorResponse(res, 500, 'Authentication failed', error.message);
  }
};

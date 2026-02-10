import * as authService from './auth.service.js';
import { successResponse, errorResponse } from '../../utils/response.util.js';

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    
    return successResponse(res, 201, 'User registered successfully', result);
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    
    return successResponse(res, 200, 'Login successful', result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user._id);
    
    return successResponse(res, 200, 'User profile retrieved', user);
  } catch (error) {
    next(error);
  }
};

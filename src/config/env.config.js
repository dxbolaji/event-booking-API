import dotenv from 'dotenv';

dotenv.config();

/**
 * Environment configuration object
 * Validates and exports all environment variables
 */
const envConfig = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/event-booking-db',
  },
  
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },
};

// Validate critical environment variables
if (!envConfig.jwt.secret) {
  throw new Error('FATAL ERROR: JWT_SECRET is not defined in environment variables');
}

if (!envConfig.database.uri) {
  throw new Error('FATAL ERROR: MONGODB_URI is not defined in environment variables');
}

export default envConfig;

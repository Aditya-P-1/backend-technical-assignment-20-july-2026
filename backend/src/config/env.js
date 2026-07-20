'use strict';

const dotenv = require('dotenv');

// Load environment variables once, as early as possible.
dotenv.config();

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === null || value === '') {
    // JWT_SECRET is the only value we hard-fail on, everything else has a sane default.
    if (name === 'JWT_SECRET') {
      throw new Error(`Missing required environment variable: ${name}`);
    }
  }
  return value;
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isTest: process.env.NODE_ENV === 'test',
  port: parseInt(process.env.PORT || '4000', 10),

  jwt: {
    secret: required('JWT_SECRET', process.env.NODE_ENV === 'test' ? 'test_secret' : undefined),
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },

  mysql: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: parseInt(process.env.MYSQL_PORT || '3306', 10),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'artist_booking',
  },

  mongo: {
    uri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/artist_booking',
  },

  seed: {
    password: process.env.SEED_PASSWORD || 'Password123!',
  },
};

module.exports = env;

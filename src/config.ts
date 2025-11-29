import * as dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  targetUrl: process.env.TARGET_URL || 'https://jsonplaceholder.typicode.com/posts/1',
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '10000', 10),
  enableLogging: process.env.ENABLE_LOGGING === 'true',
};
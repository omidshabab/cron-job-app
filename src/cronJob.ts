import axios from 'axios';
import { config } from './config';

interface CronJobStats {
  totalRuns: number;
  successfulRuns: number;
  failedRuns: number;
  lastRunTime: Date | null;
  lastStatus: 'success' | 'error' | 'pending';
}

export const stats: CronJobStats = {
  totalRuns: 0,
  successfulRuns: 0,
  failedRuns: 0,
  lastRunTime: null,
  lastStatus: 'pending',
};

export async function executeHttpRequest(): Promise<void> {
  stats.totalRuns++;
  stats.lastRunTime = new Date();

  try {
    const startTime = Date.now();
    
    if (config.enableLogging) {
      console.log(`[${new Date().toISOString()}] Making HTTP request to: ${config.targetUrl}`);
    }

    const response = await axios.get(config.targetUrl, {
      timeout: config.requestTimeout,
      headers: {
        'User-Agent': 'Cron-Job-App/1.0',
      },
    });

    const duration = Date.now() - startTime;
    stats.successfulRuns++;
    stats.lastStatus = 'success';

    if (config.enableLogging) {
      console.log(`[${new Date().toISOString()}] ✓ Request successful`);
      console.log(`Status: ${response.status}`);
      console.log(`Duration: ${duration}ms`);
      console.log(`Response preview: ${JSON.stringify(response.data).substring(0, 200)}...`);
      console.log(`Stats: ${stats.successfulRuns}/${stats.totalRuns} successful\n`);
    }
  } catch (error) {
    stats.failedRuns++;
    stats.lastStatus = 'error';

    if (config.enableLogging) {
      console.error(`[${new Date().toISOString()}] ✗ Request failed`);
      if (axios.isAxiosError(error)) {
        console.error(`Error: ${error.message}`);
        if (error.response) {
          console.error(`Status: ${error.response.status}`);
        }
      } else {
        console.error(`Error: ${error}`);
      }
      console.error(`Stats: ${stats.failedRuns}/${stats.totalRuns} failed\n`);
    }
  }
}
import cron from 'node-cron';
import http from 'http';
import { executeHttpRequest, stats } from './cronJob';
import { config } from './config';

// Schedule cron job to run every 30 seconds
const cronExpression = '*/30 * * * * *'; // Every 30 seconds

console.log('🚀 Starting Cron Job Application...');
console.log(`Target URL: ${config.targetUrl}`);
console.log(`Cron Schedule: Every 30 seconds`);
console.log(`Logging: ${config.enableLogging ? 'Enabled' : 'Disabled'}\n`);

// Start the cron job
const task = cron.schedule(cronExpression, async () => {
  await executeHttpRequest();
}, {
  scheduled: true,
  timezone: "UTC"
});

// Run immediately on startup
executeHttpRequest();

// Create a simple HTTP server for health checks (required by Render)
const server = http.createServer((req, res) => {
  if (req.url === '/health' || req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'healthy',
      cronJobRunning: true,
      stats: {
        totalRuns: stats.totalRuns,
        successfulRuns: stats.successfulRuns,
        failedRuns: stats.failedRuns,
        lastRunTime: stats.lastRunTime,
        lastStatus: stats.lastStatus,
        successRate: stats.totalRuns > 0 
          ? `${((stats.successfulRuns / stats.totalRuns) * 100).toFixed(2)}%`
          : '0%',
      },
      timestamp: new Date().toISOString(),
    }, null, 2));
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(config.port, () => {
  console.log(`✓ Health check server running on port ${config.port}`);
  console.log(`✓ Visit http://localhost:${config.port}/health to see stats\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n⚠ SIGTERM received, shutting down gracefully...');
  task.stop();
  server.close(() => {
    console.log('✓ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n⚠ SIGINT received, shutting down gracefully...');
  task.stop();
  server.close(() => {
    console.log('✓ Server closed');
    process.exit(0);
  });
});
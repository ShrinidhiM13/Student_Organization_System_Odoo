import http from 'http';
import app from './app';
import { env } from './config/env';
import { initSocketIO } from './shared/websocket/socket';
import { logger } from './shared/utils/logger';
import { prisma } from './config/prisma';
import { redis } from './config/redis';

const server = http.createServer(app);

// Initialize Socket.io
initSocketIO(server);

const PORT = env.PORT || 5000;

server.listen(PORT, () => {
  logger.info(`Skyline Backend Server running on http://localhost:${PORT}`);
  logger.info(`Environment: ${env.NODE_ENV}`);
});

// Graceful shutdown
async function gracefulShutdown(signal: string) {
  logger.info(`[Shutdown] Received ${signal}. Closing server gracefully...`);
  server.close(async () => {
    try {
      await prisma.$disconnect();
      redis.disconnect();
      logger.info('[Shutdown] Database and Redis connections closed. Exiting process.');
      process.exit(0);
    } catch (err) {
      logger.error('[Shutdown Error]:', err);
      process.exit(1);
    }
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

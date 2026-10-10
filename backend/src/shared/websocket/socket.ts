import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { logger } from '../utils/logger';

export let io: SocketIOServer;

export function initSocketIO(httpServer: HttpServer) {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // JWT auth middleware for socket connections
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      // Allow unauthenticated connection to public rooms like live event availability
      return next();
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as any;
      socket.data.user = decoded;
      return next();
    } catch (err) {
      logger.warn('[Socket Auth Warning]: Invalid token, treating as guest socket');
      return next();
    }
  });

  io.on('connection', (socket: Socket) => {
    logger.info(`[Socket Connected]: ${socket.id} (User: ${socket.data.user?.userId || 'guest'})`);

    // Join event room for live seats & attendance
    socket.on('join:event', (eventId: string) => {
      socket.join(`event:${eventId}`);
      logger.debug(`Socket ${socket.id} joined event:${eventId}`);
    });

    socket.on('leave:event', (eventId: string) => {
      socket.leave(`event:${eventId}`);
    });

    // Join fundraising room
    socket.on('join:fundraiser', (campaignId: string) => {
      socket.join(`fundraiser:${campaignId}`);
    });

    // Join user private room for notifications
    if (socket.data.user?.userId) {
      socket.join(`user:${socket.data.user.userId}`);
    }

    socket.on('disconnect', () => {
      logger.debug(`[Socket Disconnected]: ${socket.id}`);
    });
  });

  return io;
}

// Broadcasting helpers
export const socketEvents = {
  emitEventSeatUpdate: (eventId: string, availableSeats: number, totalCapacity: number) => {
    if (io) {
      io.to(`event:${eventId}`).emit('event:seats_updated', {
        eventId,
        availableSeats,
        totalCapacity,
      });
      io.emit('public:event_seats_changed', { eventId, availableSeats });
    }
  },

  emitFundraisingUpdate: (campaignId: string, collectedAmount: number, targetAmount: number) => {
    if (io) {
      io.to(`fundraiser:${campaignId}`).emit('fundraiser:progress_updated', {
        campaignId,
        collectedAmount,
        targetAmount,
      });
      io.emit('public:fundraiser_progress', { campaignId, collectedAmount, targetAmount });
    }
  },

  emitTaskStatusUpdate: (eventId: string, taskId: string, status: string) => {
    if (io) {
      io.to(`event:${eventId}`).emit('task:status_changed', { taskId, status });
    }
  },

  emitUserNotification: (userId: string, notification: any) => {
    if (io) {
      io.to(`user:${userId}`).emit('notification:new', notification);
    }
  },

  emitDashboardRefresh: (scope: string) => {
    if (io) {
      io.emit('dashboard:refresh', { scope });
    }
  },
};

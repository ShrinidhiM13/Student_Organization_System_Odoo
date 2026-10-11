import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { apiRateLimiter } from './shared/middlewares/rateLimiter';
import { errorHandler } from './shared/middlewares/errorHandler';

// Modules
import authRoutes from './modules/auth/auth.routes';
import rolesRoutes from './modules/roles/roles.routes';
import verificationRoutes from './modules/verification/verification.routes';
import membershipRoutes from './modules/memberships/membership.routes';
import eventRoutes from './modules/events/event.routes';
import ticketingRoutes from './modules/ticketing/ticketing.routes';
import fundraisingRoutes from './modules/fundraising/fundraising.routes';
import merchandiseRoutes from './modules/merchandise/merchandise.routes';
import financeRoutes from './modules/finance/finance.routes';
import contentRoutes from './modules/content/content.routes';
import handoverRoutes from './modules/handover/handover.routes';
import uploadRoutes from './modules/upload/upload.routes';
import notificationRoutes from './modules/notifications/notification.routes';

import path from 'path';
import cookieParser from 'cookie-parser';

const app = express();

// Security middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, origin || true);
    },
    credentials: true,
  })
);

// Cookie parser for secure session verification
app.use(cookieParser());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/api/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Apply IP-based rate limiting on all /api routes
app.use('/api', apiRateLimiter);

// Health check endpoints
const healthHandler = (req: express.Request, res: express.Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Skyline Student Organization API',
  });
};
app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Mount modules
app.use('/api/auth', authRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/admin', rolesRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/memberships', membershipRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/ticketing', ticketingRoutes);
app.use('/api/fundraising', fundraisingRoutes);
app.use('/api/merchandise', merchandiseRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/handover', handoverRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Central error handler
app.use(errorHandler);

export default app;

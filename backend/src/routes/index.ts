import { Router } from "express";
import healthRoutes from "./health.routes";
import authRoutes from "../modules/auth/auth.routes";
import organizationRoutes from "../modules/organization/organization.routes";
import membersRoutes from "../modules/members/members.routes";
import membershipsRoutes from "../modules/memberships/memberships.routes";
import eventsRoutes from "../modules/events/events.routes";
import ticketingRoutes from "../modules/ticketing/ticketing.routes";
import financeRoutes from "../modules/finance/finance.routes";
import expensesRoutes from "../modules/expenses/expenses.routes";
import merchandiseRoutes from "../modules/merchandise/merchandise.routes";
import fundraisingRoutes from "../modules/fundraising/fundraising.routes";
import tasksRoutes from "../modules/tasks/tasks.routes";
import announcementsRoutes from "../modules/announcements/announcements.routes";
import notificationsRoutes from "../modules/notifications/notifications.routes";
import dashboardsRoutes from "../modules/dashboards/dashboards.routes";
import uploadRoutes from "../modules/upload/upload.routes";

const apiRouter = Router();

// Foundational health & readiness
apiRouter.use("/health", healthRoutes);

// Auth & Single Organization Profile
apiRouter.use("/auth", authRoutes);
apiRouter.use("/organization", organizationRoutes);

// Core Modules
apiRouter.use("/members", membersRoutes);
apiRouter.use("/memberships", membershipsRoutes);
apiRouter.use("/events", eventsRoutes);
apiRouter.use("/tickets", ticketingRoutes);
apiRouter.use("/finance", financeRoutes);
apiRouter.use("/expenses", expensesRoutes);
apiRouter.use("/merchandise", merchandiseRoutes);
apiRouter.use("/fundraising", fundraisingRoutes);
apiRouter.use("/tasks", tasksRoutes);
apiRouter.use("/announcements", announcementsRoutes);
apiRouter.use("/notifications", notificationsRoutes);
apiRouter.use("/dashboard", dashboardsRoutes);
apiRouter.use("/upload", uploadRoutes);

export default apiRouter;

import { Router } from "express";
import healthRoutes from "./health.routes";
import authRoutes from "../modules/auth/auth.routes";
import organizationRoutes from "../modules/organization/organization.routes";

const apiRouter = Router();

// Foundational health & readiness routes
apiRouter.use("/health", healthRoutes);

// Authentication Module (Phase 1)
apiRouter.use("/auth", authRoutes);

// Organization Profile & Settings (Single-Organization Phase 1)
apiRouter.use("/organization", organizationRoutes);

export default apiRouter;

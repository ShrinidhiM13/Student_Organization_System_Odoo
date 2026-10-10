import { Router } from "express";
import healthRoutes from "./health.routes";
import authRoutes from "../modules/auth/auth.routes";

const apiRouter = Router();

// Foundational health & readiness routes
apiRouter.use("/health", healthRoutes);

// Authentication Module (Phase 1)
apiRouter.use("/auth", authRoutes);

export default apiRouter;

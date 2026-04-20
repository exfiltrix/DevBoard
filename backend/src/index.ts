import express from "express";
import type { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { rateLimit } from "express-rate-limit";
import { prisma } from "./lib/prisma.ts";
import authRoutes from "./routes/auth.ts";
import tasksRoutes from "./routes/tasks.ts";
import cron from "node-cron";
import { MetricsService } from "./services/metricsService.ts";

dotenv.config();

const app: Express = express();

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, error: "Too many requests, please try again later." }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20, // Strict limit for auth
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, error: "Too many login attempts, please try again later." }
});

// Middleware
app.use(limiter);
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api", tasksRoutes);

// Cron job: Create metrics snapshot every day at midnight
cron.schedule("0 0 * * *", async () => {
  console.log("Running daily metrics snapshot...");
  try {
    await MetricsService.createDailySnapshot();
    console.log("Metrics snapshot created successfully");
  } catch (error) {
    console.error("Failed to create metrics snapshot:", error);
  }
});

// Health check
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal server error",
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, error: "Not found" });
});

const PORT = parseInt(process.env.PORT || "3001", 10);

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(async () => {
    await prisma.$disconnect();
    console.log("Prisma disconnected");
    process.exit(0);
  });
});

export default app;
export { prisma };

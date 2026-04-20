import { Router, Response } from "express";
import { authMiddleware } from "../middleware/authMiddleware.ts";
import { GithubService } from "../services/githubService.ts";
import { MetricsService } from "../services/metricsService.ts";
import { validate } from "../middleware/validate.ts";
import { createBoardSchema, createTaskSchema, updateTaskSchema } from "../schemas/index.ts";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.ts";
import { TasksService } from "../services/tasksService.ts";
import type { CreateTaskRequest, UpdateTaskRequest } from "../types/index.ts";

const router = Router();

// Boards
router.get("/boards/:boardId/metrics", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const metrics = await MetricsService.getBoardMetrics(req.params.boardId as string);
    res.json({ success: true, data: metrics });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post("/boards/:boardId/sync", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const result = await GithubService.syncIssues(req.params.boardId as string, req.user.userId);
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post("/boards", authMiddleware, validate(createBoardSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const board = await TasksService.createBoard(req.user.userId, req.body);
    res.status(201).json({ success: true, data: board });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.get("/boards", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const boards = await TasksService.getBoards(req.user.userId);
    res.json({ success: true, data: boards });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.get("/boards/:boardId", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const board = await TasksService.getBoard(req.params.boardId as string, req.user.userId);
    res.json({ success: true, data: board });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Tasks
router.post("/tasks", authMiddleware, validate(createTaskSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const data: CreateTaskRequest = req.body;
    const task = await TasksService.createTask(data.boardId, req.user.userId, data);
    res.status(201).json({ success: true, data: task });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.get("/boards/:boardId/tasks", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const tasks = await TasksService.getTasks(req.params.boardId as string);
    res.json({ success: true, data: tasks });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.patch("/tasks/:taskId", authMiddleware, validate(updateTaskSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const data: UpdateTaskRequest = req.body;
    const task = await TasksService.updateTask(
      req.params.taskId as string,
      req.body.boardId,
      req.user.userId,
      data
    );
    res.json({ success: true, data: task });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.delete("/tasks/:taskId", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    await TasksService.deleteTask(req.params.taskId as string, req.body.boardId, req.user.userId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export default router;

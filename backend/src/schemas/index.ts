import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const createBoardSchema = z.object({
  name: z.string().min(1).max(100),
  githubRepo: z.string().optional().nullable(),
});

export const createTaskSchema = z.object({
  boardId: z.string().uuid(),
  columnId: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  label: z.enum(["FEATURE", "BUG", "CHORE"]).optional(),
  estimateHours: z.number().min(0).optional().nullable(),
});

export const updateTaskSchema = z.object({
  boardId: z.string().uuid(),
  columnId: z.string().uuid().optional(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  label: z.enum(["FEATURE", "BUG", "CHORE"]).optional(),
  estimateHours: z.number().min(0).optional().nullable(),
});

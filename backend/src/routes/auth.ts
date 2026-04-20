import type { Request, Response } from "express";
import { Router } from "express";
import { AuthService } from "../services/authService.ts";
import { GithubService } from "../services/githubService.ts";
import { authMiddleware } from "../middleware/authMiddleware.ts";
import { validate } from "../middleware/validate.ts";
import { registerSchema, loginSchema } from "../schemas/index.ts";
import { prisma } from "../lib/prisma.ts";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.ts";
import type { AuthRequest } from "../types/index.ts";

const router = Router();

router.post("/register", validate(registerSchema), async (req: Request, res: Response) => {
  try {
    const data: AuthRequest = req.body;
    const result = await AuthService.register(data);
    res.status(201).json({ success: true, data: result });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post("/login", validate(loginSchema), async (req: Request, res: Response) => {
  try {
    const data: AuthRequest = req.body;
    const result = await AuthService.login(data);
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(401).json({ success: false, error: error.message });
  }
});

router.get("/me", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const user = await AuthService.getUser(req.user.userId);
    res.json({ success: true, data: user });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post("/github/config", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const { clientId, clientSecret } = req.body;
    
    await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        githubClientId: clientId,
        githubClientSecret: clientSecret,
      },
    });

    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post("/github/callback", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const { code } = req.body;
    const accessToken = await GithubService.getAccessToken(code, req.user.userId);
    const githubUser = await GithubService.getGithubUser(accessToken);

    await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        accessToken,
        githubId: String(githubUser.id),
      },
    });

    res.json({ success: true, data: { githubId: githubUser.id } });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post("/github/token", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }
    const { token } = req.body;
    if (!token) throw new Error("Token is required");

    const githubUser = await GithubService.getGithubUser(token);

    await prisma.user.update({
      where: { id: req.user.userId },
      data: { 
        accessToken: token,
        githubId: String(githubUser.id)
      },
    });

    res.json({ success: true, data: { githubId: githubUser.id } });
  } catch (error: any) {
    const message = error.response?.status === 401 
      ? "Invalid GitHub token. Please check your permissions." 
      : error.message;
    res.status(400).json({ success: false, error: message });
  }
});

export default router;

import { Router, Request, Response } from "express";
import { AuthService } from "../services/authService.ts";
import { authMiddleware, AuthenticatedRequest } from "../middleware/authMiddleware.ts";
import { AuthRequest } from "../types/index.ts";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  try {
    const data: AuthRequest = req.body;
    const result = await AuthService.register(data);
    res.status(201).json({ success: true, data: result });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post("/login", async (req: Request, res: Response) => {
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

export default router;

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.ts";
import type { AuthRequest, AuthResponse, UserDTO } from "../types/index.ts";

export class AuthService {
  static async register(data: AuthRequest): Promise<AuthResponse> {
    const { email, password } = data;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error("User already exists");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: { email, passwordHash },
    });

    // Generate token
    const token = this.generateToken(user.id, user.email);

    return {
      token,
      user: { id: user.id, email: user.email },
    };
  }

  static async login(data: AuthRequest): Promise<AuthResponse> {
    const { email, password } = data;

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error("User not found");
    }

    // Check password
    if (!user.passwordHash) {
      throw new Error("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    // Generate token
    const token = this.generateToken(user.id, user.email);

    return {
      token,
      user: { id: user.id, email: user.email },
    };
  }

  static async getUser(userId: string): Promise<UserDTO> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error("User not found");
    }
    return {
      id: user.id,
      email: user.email,
      githubId: user.githubId || undefined,
    };
  }

  private static generateToken(userId: string, email: string): string {
    return jwt.sign(
      { userId, email },
      process.env.JWT_SECRET || "secret",
      { expiresIn: (process.env.JWT_EXPIRE_IN || "7d") as any }
    );
  }
}

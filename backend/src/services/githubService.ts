import axios from "axios";
import { prisma } from "../lib/prisma.ts";

export class GithubService {
  // Use user-provided credentials or fallback to system environment variables
  private static getCredentials(user: any) {
    return {
      clientId: user.githubClientId || process.env.GITHUB_CLIENT_ID,
      clientSecret: user.githubClientSecret || process.env.GITHUB_CLIENT_SECRET,
    };
  }

  static async getAccessToken(code: string, userId: string): Promise<string> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    const { clientId, clientSecret } = this.getCredentials(user);

    if (!clientId || !clientSecret) {
      throw new Error("GitHub Client ID or Secret not configured by user or system.");
    }

    const response = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: clientId,
        client_secret: clientSecret,
        code,
      },
      {
        headers: { Accept: "application/json" },
      }
    );

    if (response.data.error) {
      throw new Error(response.data.error_description || response.data.error);
    }

    return response.data.access_token;
  }

  static async getGithubUser(accessToken: string) {
    const response = await axios.get("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return response.data;
  }

  static async syncIssues(boardId: string, userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: { columns: { orderBy: { order: "asc" } } },
    });

    if (!user?.accessToken) {
      throw new Error("GitHub account not connected. Please connect via Settings.");
    }

    if (!board?.githubRepo) {
      throw new Error("No repository linked to this board.");
    }

    const parts = board.githubRepo.split("/").map(p => p.trim());
    if (parts.length < 2) {
      throw new Error("Invalid repository format. Use 'owner/repo'.");
    }
    const [owner, repo] = parts;
    
    try {
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/issues`,
        {
          headers: { Authorization: `Bearer ${user.accessToken}` },
          params: { state: "all", per_page: 100 },
        }
      );

      const issues = response.data;
      if (!Array.isArray(issues)) return { synced: 0 };

      const firstColumn = board.columns[0];
      const lastColumn = board.columns[board.columns.length - 1];

      for (const issue of issues) {
        if (issue.pull_request) continue;

        const existingTask = await prisma.task.findFirst({
          where: { boardId, githubIssueId: issue.number },
        });

        const targetColumnId = issue.state === "closed" ? lastColumn.id : (existingTask?.columnId || firstColumn.id);

        if (existingTask) {
          await prisma.task.update({
            where: { id: existingTask.id },
            data: {
              title: issue.title,
              description: issue.body || "",
              columnId: targetColumnId,
            },
          });
        } else {
          await prisma.task.create({
            data: {
              boardId,
              columnId: targetColumnId,
              githubIssueId: issue.number,
              title: issue.title,
              description: issue.body || "",
              priority: "MEDIUM",
              label: issue.labels.find((l: any) => l.name.toLowerCase().includes("bug")) ? "BUG" : "FEATURE",
            },
          });
        }
      }

      return { synced: issues.length };
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error(
          `GitHub Repository '${owner}/${repo}' not found. ` +
          "Check the repository path or ensure your token has 'repo' scope."
        );
      }
      if (error.response?.status === 401) {
        throw new Error("Invalid GitHub token. Please reconnect your account.");
      }
      throw error;
    }
  }
}

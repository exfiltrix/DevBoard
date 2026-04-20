import { prisma } from "../lib/prisma.ts";

export class MetricsService {
  static async getBoardMetrics(boardId: string) {
    const tasks = await prisma.task.findMany({
      where: { boardId },
    });

    const completedTasks = tasks.filter((t) => t.completedAt !== null);
    
    // 1. Velocity (tasks completed in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const velocity = completedTasks.filter((t) => t.completedAt! >= sevenDaysAgo).length;

    // 2. Average Cycle Time (hours from startedAt to completedAt)
    const cycleTimes = completedTasks
      .filter((t) => t.startedAt !== null && t.completedAt !== null)
      .map((t) => {
        const diff = t.completedAt!.getTime() - t.startedAt!.getTime();
        return diff / (1000 * 60 * 60); // convert to hours
      });

    const avgCycleTime = cycleTimes.length > 0 
      ? cycleTimes.reduce((a, b) => a + b, 0) / cycleTimes.length 
      : 0;

    // 3. Throughput by label (distribution)
    const throughput: Record<string, number> = {
      FEATURE: 0,
      BUG: 0,
      CHORE: 0,
    };

    completedTasks.forEach((t) => {
      if (t.label in throughput) {
        throughput[t.label]++;
      }
    });

    // 4. Metrics History (Snapshots)
    const history = await prisma.metricsSnapshot.findMany({
      where: { boardId },
      orderBy: { snapshotDate: "asc" },
      take: 30,
    });

    return {
      velocity,
      avgCycleTime: Math.round(avgCycleTime * 10) / 10,
      throughput,
      history,
    };
  }

  static async createDailySnapshot() {
    const boards = await prisma.board.findMany();
    
    for (const board of boards) {
      const metrics = await this.getBoardMetrics(board.id);
      
      await prisma.metricsSnapshot.create({
        data: {
          boardId: board.id,
          velocity: metrics.velocity,
          avgCycleTime: metrics.avgCycleTime,
        },
      });
    }
  }
}

import { prisma } from "../lib/prisma.ts";
import {
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskDTO,
  CreateBoardRequest,
  BoardDTO,
} from "../types/index.ts";

export class TasksService {
  // Boards
  static async createBoard(
    userId: string,
    data: CreateBoardRequest
  ): Promise<BoardDTO> {
    const board = await prisma.board.create({
      data: {
        ...data,
        userId,
        columns: {
          create: [
            { name: "Todo", order: 0 },
            { name: "In Progress", order: 1 },
            { name: "Done", order: 2 },
          ],
        },
      },
      include: { columns: true },
    });

    return this.formatBoard(board);
  }

  static async getBoards(userId: string): Promise<BoardDTO[]> {
    const boards = await prisma.board.findMany({
      where: { userId },
      include: { columns: true, tasks: true },
    });

    return boards.map((b) => this.formatBoard(b));
  }

  static async getBoard(boardId: string, userId: string): Promise<BoardDTO> {
    const board = await prisma.board.findFirst({
      where: { id: boardId, userId },
      include: { columns: { include: { tasks: true } }, tasks: true },
    });

    if (!board) {
      throw new Error("Board not found");
    }

    return this.formatBoard(board);
  }

  // Tasks
  static async createTask(
    boardId: string,
    userId: string,
    data: CreateTaskRequest
  ): Promise<TaskDTO> {
    // Verify user owns the board
    const board = await prisma.board.findFirst({
      where: { id: boardId, userId },
    });

    if (!board) {
      throw new Error("Board not found");
    }

    const task = await prisma.task.create({
      data: {
        ...data,
        boardId,
      },
    });

    return this.formatTask(task);
  }

  static async getTasks(boardId: string): Promise<TaskDTO[]> {
    const tasks = await prisma.task.findMany({
      where: { boardId },
      orderBy: { order: "asc" },
    });

    return tasks.map((t) => this.formatTask(t));
  }

  static async updateTask(
    taskId: string,
    boardId: string,
    userId: string,
    data: UpdateTaskRequest
  ): Promise<TaskDTO> {
    // Verify user owns the board
    const board = await prisma.board.findFirst({
      where: { id: boardId, userId },
      include: { columns: { orderBy: { order: "asc" } } },
    });

    if (!board) {
      throw new Error("Board not found");
    }

    const updateData: any = { ...data };

    // Set startedAt and completedAt based on column
    if (data.columnId) {
      const targetColumn = board.columns.find((c) => c.id === data.columnId);
      if (targetColumn) {
        if (targetColumn.name === "In Progress") {
          updateData.startedAt = new Date();
        } else if (targetColumn.name === "Done") {
          updateData.completedAt = new Date();
        }
      }
    }

    const task = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
    });

    return this.formatTask(task);
  }

  static async deleteTask(
    taskId: string,
    boardId: string,
    userId: string
  ): Promise<void> {
    // Verify user owns the board
    const board = await prisma.board.findFirst({
      where: { id: boardId, userId },
    });

    if (!board) {
      throw new Error("Board not found");
    }

    await prisma.task.delete({ where: { id: taskId } });
  }

  private static formatBoard(board: any): BoardDTO {
    return {
      id: board.id,
      name: board.name,
      githubRepo: board.githubRepo,
      userId: board.userId,
      createdAt: board.createdAt,
      updatedAt: board.updatedAt,
      columns: board.columns,
      tasks: board.tasks?.map((t: any) => this.formatTask(t)),
    };
  }

  private static formatTask(task: any): TaskDTO {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      label: task.label,
      estimateHours: task.estimateHours,
      githubIssueId: task.githubIssueId,
      columnId: task.columnId,
      boardId: task.boardId,
      startedAt: task.startedAt,
      completedAt: task.completedAt,
      order: task.order,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}

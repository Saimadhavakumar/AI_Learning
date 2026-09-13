import prisma from "../../utils/prisma";

export class AILoggerService {
  public static async logUsage(params: {
    userId?: string;
    provider: string;
    model: string;
    operation: string;
    tokensUsed?: number;
    latencyMs: number;
    success?: boolean;
  }) {
    try {
      let validUserId: string | null = null;
      if (params.userId) {
        const user = await prisma.user.findUnique({ where: { id: params.userId } });
        if (user) validUserId = user.id;
      }

      await prisma.aiUsageLog.create({
        data: {
          userId: validUserId,
          provider: params.provider,
          model: params.model,
          operation: params.operation,
          tokensUsed: params.tokensUsed ?? 0,
          latencyMs: params.latencyMs,
          success: params.success ?? true,
        },
      });
    } catch (err: any) {
      console.error("[AILoggerService] Failed to record usage log:", err.message);
    }
  }
}

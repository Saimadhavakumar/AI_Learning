import prisma from "../../utils/prisma";

export class MasteryService {
  public static async calculateTopicMastery(userId: string, topicId: string) {
    const quizSubmissions = await prisma.quizSubmission.findMany({
      where: { userId, quiz: { topicId } },
      orderBy: { createdAt: "desc" },
      take: 3,
    });

    const codingSubmissions = await prisma.codingSubmission.findMany({
      where: { userId, problem: { topicId } },
      orderBy: { createdAt: "desc" },
      take: 3,
    });

    let quizScore: number | null = null;
    if (quizSubmissions.length > 0) {
      const sum = quizSubmissions.reduce((acc, curr) => acc + curr.score, 0);
      quizScore = sum / quizSubmissions.length;
    }

    let codingScore: number | null = null;
    if (codingSubmissions.length > 0) {
      const passedCount = codingSubmissions.filter((s) => s.isPassed).length;
      codingScore = (passedCount / codingSubmissions.length) * 100;
    }

    let masteryScore = 0;
    if (quizScore !== null && codingScore !== null) {
      masteryScore = Math.round(quizScore * 0.5 + codingScore * 0.5);
    } else if (quizScore !== null) {
      masteryScore = Math.round(quizScore);
    } else if (codingScore !== null) {
      masteryScore = Math.round(codingScore);
    }

    let state: "NOT_STARTED" | "LEARNING" | "STRUGGLING" | "DEVELOPING" | "MASTERED" | "NEEDS_REVISION" = "LEARNING";

    if (masteryScore >= 85) {
      state = "MASTERED";
    } else if (masteryScore >= 65) {
      state = "DEVELOPING";
    } else if (masteryScore < 50 && (quizSubmissions.length > 0 || codingSubmissions.length > 0)) {
      state = "STRUGGLING";
    }

    const record = await prisma.masteryRecord.upsert({
      where: { userId_topicId: { userId, topicId } },
      create: {
        userId,
        topicId,
        masteryScore,
        state,
        quizScore,
        codingScore,
        lastEvaluatedAt: new Date(),
      },
      update: {
        masteryScore,
        state,
        quizScore,
        codingScore,
        lastEvaluatedAt: new Date(),
      },
    });

    return record;
  }

  public static async getUserMasterySummary(userId: string) {
    const records = await prisma.masteryRecord.findMany({
      where: { userId },
      include: { topic: { select: { id: true, title: true } } },
    });

    const weakTopics = records.filter((r) => r.state === "STRUGGLING" || r.masteryScore < 50);
    const masteredTopics = records.filter((r) => r.state === "MASTERED" || r.masteryScore >= 85);

    return {
      totalEvaluated: records.length,
      weakTopics: weakTopics.map((r) => ({ topicId: r.topicId, title: r.topic.title, score: r.masteryScore })),
      masteredTopics: masteredTopics.map((r) => ({ topicId: r.topicId, title: r.topic.title, score: r.masteryScore })),
      allRecords: records,
    };
  }
}

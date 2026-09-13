import prisma from "../../utils/prisma";

export class LearnerContextService {
  public static async getLearnerContext(userId: string, topicId?: string) {
    const profile = await prisma.learnerProfile.findUnique({
      where: { userId },
    });

    const activeTrack = await prisma.userTrack.findFirst({
      where: { userId, status: "ACTIVE" },
      include: { track: true },
    });

    let activeTopic: any = null;
    if (topicId) {
      activeTopic = await prisma.topic.findUnique({
        where: { id: topicId },
        select: { id: true, title: true, orderIndex: true },
      });
    }

    const masteryRecords = await prisma.masteryRecord.findMany({
      where: { userId },
      include: { topic: { select: { title: true } } },
      orderBy: { updatedAt: "desc" },
      take: 10,
    });

    const weakTopics = masteryRecords
      .filter((m) => m.state === "STRUGGLING" || m.masteryScore < 50)
      .map((m) => m.topic.title);

    const masteredTopics = masteryRecords
      .filter((m) => m.state === "MASTERED" || m.masteryScore >= 80)
      .map((m) => m.topic.title);

    const recentSubmissions = await prisma.quizSubmission.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    const memory = await prisma.learnerMemory.findUnique({
      where: { userId },
      include: { items: { take: 10 } },
    });

    return {
      learnerProfile: profile ? {
        goal: profile.goal,
        level: profile.declaredLevel,
        subject: profile.subject,
        durationDays: profile.durationDays,
      } : null,
      activeTrackTitle: activeTrack?.track?.title ?? "General Learning",
      activeTopicTitle: activeTopic?.title ?? null,
      weakTopics,
      masteredTopics,
      recentQuizScores: recentSubmissions.map((s) => s.score),
      misconceptions: memory?.items.filter((i) => i.type === "MISCONCEPTION").map((i) => i.description) ?? [],
    };
  }
}

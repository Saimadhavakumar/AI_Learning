import prisma from "../../utils/prisma";

export class WeaknessDetectorService {
  public static async detectWeakness(userId: string, topicId: string) {
    const record = await prisma.masteryRecord.findUnique({
      where: { userId_topicId: { userId, topicId } },
      include: { topic: true },
    });

    if (!record) return null;

    if (record.state === "STRUGGLING" || record.masteryScore < 50) {
      await prisma.learningEvent.create({
        data: {
          userId,
          eventType: "WEAKNESS_DETECTED",
          payloadJson: {
            topicId,
            topicTitle: record.topic.title,
            masteryScore: record.masteryScore,
            state: record.state,
          },
        },
      });

      return {
        isWeak: true,
        topicId,
        topicTitle: record.topic.title,
        masteryScore: record.masteryScore,
        remediationRecommended: true,
      };
    }

    return { isWeak: false };
  }
}

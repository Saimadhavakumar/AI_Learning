import prisma from "../../utils/prisma";
import { MasteryService } from "../mastery/mastery.service";

export interface NextActionRecommendation {
  actionType:
    | "LEARN_TOPIC"
    | "REVIEW_TOPIC"
    | "TAKE_QUIZ"
    | "SOLVE_CODING"
    | "BUILD_PROJECT"
    | "RETRY_CONCEPT"
    | "PRACTICE_WEAK_AREA"
    | "TAKE_DIAGNOSTIC";
  topicId?: string;
  topicTitle?: string;
  reason: string;
  suggestedResourceUrl?: string;
}

export class NextActionService {
  public static async getNextBestAction(userId: string): Promise<NextActionRecommendation> {
    const profile = await prisma.learnerProfile.findUnique({ where: { userId } });
    if (!profile) {
      return {
        actionType: "TAKE_DIAGNOSTIC",
        reason: "Complete your onboarding profile to initialize your adaptive learning journey.",
      };
    }

    const pendingDiagnostic = await prisma.diagnosticAssessment.findFirst({
      where: { userId, status: "PENDING" },
    });
    if (pendingDiagnostic) {
      return {
        actionType: "TAKE_DIAGNOSTIC",
        reason: "Complete your baseline diagnostic assessment to customize your roadmap.",
      };
    }

    const masterySummary = await MasteryService.getUserMasterySummary(userId);
    if (masterySummary.weakTopics.length > 0) {
      const weakest = masterySummary.weakTopics[0];
      return {
        actionType: "RETRY_CONCEPT",
        topicId: weakest.topicId,
        topicTitle: weakest.title,
        reason: `Your mastery score for "${weakest.title}" is ${weakest.score}%. Let's strengthen this concept before advancing.`,
        suggestedResourceUrl: `/topics/${weakest.topicId}`,
      };
    }

    const todayTask = await prisma.userDailyTask.findFirst({
      where: { userId, status: "UNLOCKED" },
      include: { topic: true },
      orderBy: { dayNumber: "asc" },
    });

    if (todayTask && todayTask.topic) {
      const record = await prisma.masteryRecord.findUnique({
        where: { userId_topicId: { userId, topicId: todayTask.topic.id } },
      });

      if (!record || record.state === "NOT_STARTED") {
        return {
          actionType: "LEARN_TOPIC",
          topicId: todayTask.topic.id,
          topicTitle: todayTask.topic.title,
          reason: `Today's objective: Master "${todayTask.topic.title}". Read the lesson explanation and start practicing.`,
          suggestedResourceUrl: `/topics/${todayTask.topic.id}`,
        };
      }

      if (record.quizScore === null) {
        return {
          actionType: "TAKE_QUIZ",
          topicId: todayTask.topic.id,
          topicTitle: todayTask.topic.title,
          reason: `You've read the explanation for "${todayTask.topic.title}". Test your understanding with the quiz!`,
          suggestedResourceUrl: `/topics/${todayTask.topic.id}/quiz`,
        };
      }

      if (record.codingScore === null) {
        return {
          actionType: "SOLVE_CODING",
          topicId: todayTask.topic.id,
          topicTitle: todayTask.topic.title,
          reason: `Pass the coding challenge for "${todayTask.topic.title}" to achieve topic mastery.`,
          suggestedResourceUrl: `/topics/${todayTask.topic.id}/coding`,
        };
      }
    }

    return {
      actionType: "LEARN_TOPIC",
      reason: "Great work! You are up to date with your current modules.",
    };
  }
}

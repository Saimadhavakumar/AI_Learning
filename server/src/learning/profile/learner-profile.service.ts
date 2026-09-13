import prisma from "../../utils/prisma";
import { CreateLearnerProfileType } from "../../ai/schemas/learner-profile.schema";

export class LearnerProfileService {
  public static async getProfile(userId: string) {
    return prisma.learnerProfile.findUnique({
      where: { userId },
    });
  }

  public static async upsertProfile(userId: string, data: CreateLearnerProfileType) {
    return prisma.learnerProfile.upsert({
      where: { userId },
      create: {
        userId,
        subject: data.subject,
        durationDays: data.durationDays,
        goal: data.goal as any,
        declaredLevel: data.declaredLevel as any,
        inferredLevel: data.declaredLevel as any,
        careerGoal: data.careerGoal ?? null,
      },
      update: {
        subject: data.subject,
        durationDays: data.durationDays,
        goal: data.goal as any,
        declaredLevel: data.declaredLevel as any,
        careerGoal: data.careerGoal ?? null,
      },
    });
  }
}

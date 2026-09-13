import { z } from "zod";

export const LearnerGoalEnum = z.enum([
  "LEARN_FROM_SCRATCH",
  "JOB_READY",
  "PLACEMENT_PREPARATION",
  "INTERVIEW_PREPARATION",
  "BUILD_PROJECTS",
  "MASTER_AND_REVISE",
]);

export const LearnerLevelEnum = z.enum([
  "COMPLETE_BEGINNER",
  "BASIC",
  "INTERMEDIATE",
  "ADVANCED",
]);

export const CreateLearnerProfileSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  durationDays: z.number().min(1).max(365).default(30),
  goal: LearnerGoalEnum.default("LEARN_FROM_SCRATCH"),
  declaredLevel: LearnerLevelEnum.default("COMPLETE_BEGINNER"),
  careerGoal: z.string().optional(),
});

export type CreateLearnerProfileType = z.infer<typeof CreateLearnerProfileSchema>;

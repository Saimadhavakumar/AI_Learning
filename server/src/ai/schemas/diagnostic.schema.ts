import { z } from "zod";

export const DiagnosticQuestionSchema = z.object({
  concept: z.string(),
  questionText: z.string(),
  questionType: z.enum(["MCQ", "SHORT_CODE", "CONCEPTUAL"]).default("MCQ"),
  options: z.array(z.string()),
  correctAnswer: z.string(),
  explanation: z.string().optional(),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
});

export const DiagnosticAssessmentSchema = z.object({
  subject: z.string(),
  questions: z.array(DiagnosticQuestionSchema),
});

export type DiagnosticAssessmentType = z.infer<typeof DiagnosticAssessmentSchema>;

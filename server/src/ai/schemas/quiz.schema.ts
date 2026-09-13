import { z } from "zod";

export const QuizQuestionSchema = z.object({
  questionText: z.string(),
  options: z.array(z.string()),
  correctAnswer: z.string(),
  explanation: z.string().optional(),
});

export const QuizSchema = z.object({
  questions: z.array(QuizQuestionSchema),
});

export type QuizType = z.infer<typeof QuizSchema>;

import { z } from "zod";

export const TutorResponseSchema = z.object({
  reply: z.string(),
  intent: z.string().optional(),
  suggestedAction: z.enum([
    "LEARN_TOPIC",
    "REVIEW_TOPIC",
    "TAKE_QUIZ",
    "SOLVE_CODING",
    "BUILD_PROJECT",
    "RETRY_CONCEPT",
    "PRACTICE_WEAK_AREA",
    "CONTINUE"
  ]).optional(),
  extractedMisconceptions: z.array(z.string()).optional().default([]),
});

export type TutorResponseType = z.infer<typeof TutorResponseSchema>;

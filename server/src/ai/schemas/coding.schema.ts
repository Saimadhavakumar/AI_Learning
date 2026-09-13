import { z } from "zod";

export const CodingExampleSchema = z.object({
  input: z.string(),
  output: z.string(),
  explanation: z.string().optional(),
});

export const CodingProblemSchema = z.object({
  title: z.string(),
  description: z.string(),
  constraints: z.array(z.string()).or(z.string()).optional(),
  examplesJson: z.array(CodingExampleSchema),
});

export const CodingEvaluationSchema = z.object({
  isPassed: z.boolean(),
  score: z.number(),
  feedback: z.string(),
  misconceptions: z.array(z.string()).optional().default([]),
});

export type CodingProblemType = z.infer<typeof CodingProblemSchema>;
export type CodingEvaluationType = z.infer<typeof CodingEvaluationSchema>;

import { z } from "zod";

export const TopicSchema = z.object({
  topicTitle: z.string(),
  orderIndex: z.number().default(0),
  description: z.string().optional(),
  concepts: z.array(z.string()).optional().default([]),
});

export const ModuleSchema = z.object({
  moduleTitle: z.string(),
  description: z.string().optional(),
  topics: z.array(TopicSchema),
});

export const RoadmapSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  modules: z.array(ModuleSchema),
});

export type RoadmapType = z.infer<typeof RoadmapSchema>;

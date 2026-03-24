import prisma from "../utils/prisma";
import aiService from "./ai.service";
import { DifficultyLevel } from "@prisma/client";

export class TopicService {

  async getTopic(topicId: string) {
    const topic = await prisma.topic.findUnique({
      where: { id: topicId },
      include: {
        module: {
          include: {
            roadmap: {
              include: { userTrack: { include: { track: true } } }
            }
          }
        },
        explanation: true,
      },
    });

    if (!topic) {
      throw new Error("Topic not found");
    }

    return topic;
  }

  /**
   * Get existing explanation or generate and persist a new one using AI.
   */
  async getOrGenerateExplanation(topicId: string) {
    const topic = await this.getTopic(topicId);

    if (topic.explanation) {
      return topic.explanation;
    }

    const trackTitle = topic.module.roadmap.userTrack.track.title;

    const aiResult = await aiService.generateExplanation(
      topic.title,
      trackTitle,
      "BEGINNER"
    );

    const explanation = await prisma.explanation.create({
      data: {
        topicId: topic.id,
        content: aiResult.content,
        exampleCode: aiResult.exampleCode ?? null,
      },
    });

    return explanation;
  }

  /**
   * Get existing quiz for topic or generate, persist, and return a new one.
   */
  async getOrGenerateQuiz(topicId: string) {
    const topic = await this.getTopic(topicId);

    const existing = await prisma.quiz.findFirst({
      where: { topicId: topic.id },
      include: { questions: true },
    });

    if (existing) {
      return existing;
    }

    const aiQuiz = await aiService.generateQuiz(topic.title);

    const quiz = await prisma.quiz.create({
      data: {
        topicId: topic.id,
        title: `Quiz: ${topic.title}`,
        questions: {
          create: aiQuiz.questions.map((q: any) => ({
            questionText: q.questionText,
            optionsJson: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation ?? null,
          })),
        },
      },
      include: { questions: true },
    });

    return quiz;
  }

  /**
   * Get existing coding problems for topic or generate one and persist.
   */
  async getOrGenerateCodingProblems(topicId: string) {
    const topic = await this.getTopic(topicId);

    const existing = await prisma.codingProblem.findMany({
      where: { topicId: topic.id },
    });

    if (existing.length > 0) {
      return existing;
    }

    const aiProblem = await aiService.generateCodingProblem(
      topic.title,
      DifficultyLevel.INTERMEDIATE
    );

    const created = await prisma.codingProblem.create({
      data: {
        topicId: topic.id,
        title: aiProblem.title,
        description: aiProblem.description,
        constraints: Array.isArray(aiProblem.constraints)
          ? aiProblem.constraints.join("\n")
          : null,
        examplesJson: aiProblem.examplesJson ?? [],
        difficulty: DifficultyLevel.INTERMEDIATE,
      },
    });

    return [created];
  }
  /**
   * Get existing project for topic or generate one and persist.
   */
  async getOrGenerateProject(topicId: string) {
    const topic = await this.getTopic(topicId);

    const existing = await prisma.project.findUnique({
      where: { topicId: topic.id },
    });

    if (existing) {
      return existing;
    }

    const trackTitle = topic.module.roadmap.userTrack.track.title;

    const aiProject = await aiService.generateProject(
      topic.title,
      trackTitle
    );

    const created = await prisma.project.create({
      data: {
        topicId: topic.id,
        title: aiProject.title,
        description: aiProject.description,
        requirements: aiProject.requirements ?? [],
        difficulty: DifficultyLevel.INTERMEDIATE,
      },
    });

    return created;
  }
}

export default new TopicService();


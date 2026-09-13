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
    const AIProviderFactory = (await import("../ai/providers/ai-provider.factory")).default;
    const provider = AIProviderFactory.getProvider();

    const system = `You are an expert programming teacher. Output MUST follow JSON format: {"content": "Markdown lesson text", "exampleCode": "Raw code"}`;
    const prompt = `Explain "${topic.title}" as part of "${trackTitle}". Target: BEGINNER.`;

    let aiResult: any;
    try {
      aiResult = await provider.generateStructured({ systemPrompt: system, userPrompt: prompt });
    } catch (e) {
      aiResult = {
        content: `# Comprehensive Guide: ${topic.title}

Welcome to **${topic.title}**! In this lesson, we break down essential concepts and hands-on techniques.

---

## 1. Foundational Architecture & Mechanics
Understanding how variables, scope, and computational rules operate helps you write robust, bug-free applications:

- **Syntax Conventions**: Clean, readable statements following standard industry style guides.
- **Data & State Representation**: Storing, retrieving, and manipulating variables in memory efficiently.
- **Execution Flow**: Organizing control structures for predictable execution.

---

## 2. Industry Best Practices
1. **Clarity over Cleverness**: Write clear code that communicates intent.
2. **Safety & Validation**: Enforce boundary conditions and validate user input.
3. **Modularity**: Break down complex problems into small, single-responsibility functions.`,
        exampleCode: `// Practical Example: ${topic.title}\nfunction runDemo() {\n  console.log("Mastering ${topic.title}...");\n  const items = [1, 2, 3, 4, 5];\n  const squared = items.map(n => n * n);\n  console.log("Result:", squared);\n}\n\nrunDemo();`
      };
    }

    const explanation = await prisma.explanation.create({
      data: {
        topicId: topic.id,
        content: aiResult.content || `# Comprehensive Guide: ${topic.title}\n\nWelcome to **${topic.title}**! This topic forms a foundational pillar of software engineering.`,
        exampleCode: aiResult.exampleCode ?? `// Example for ${topic.title}\nconsole.log("Learning ${topic.title}");`,
      },
    });

    return explanation;
  }

  /**
   * Get existing quiz for topic or generate, persist, and return a new one.
   */
  async getOrGenerateQuiz(topicId: string, userId = "system") {
    const topic = await this.getTopic(topicId);

    const existing = await prisma.quiz.findFirst({
      where: { topicId: topic.id },
      include: { questions: true },
    });

    if (existing) {
      return existing;
    }

    const quizAIService = (await import("../ai/services/quiz-ai.service")).default;
    const aiQuiz = await quizAIService.generateQuiz(userId, topic.title);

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
  async getOrGenerateCodingProblems(topicId: string, userId = "system") {
    const topic = await this.getTopic(topicId);

    const existing = await prisma.codingProblem.findMany({
      where: { topicId: topic.id },
    });

    if (existing.length > 0) {
      return existing;
    }

    const codingAIService = (await import("../ai/services/coding-ai.service")).default;
    const aiProblem = await codingAIService.generateProblem(
      userId,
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
          : (typeof aiProblem.constraints === "string" ? aiProblem.constraints : null),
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


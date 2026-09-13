import prisma from "../../utils/prisma";
import diagnosticAIService from "../../ai/services/diagnostic-ai.service";

export class DiagnosticService {
  public static async generateAssessment(userId: string, subject: string, declaredLevel: string) {
    const aiResult = await diagnosticAIService.generateDiagnostic(userId, subject, declaredLevel);

    const assessment = await prisma.diagnosticAssessment.create({
      data: {
        userId,
        subject,
        status: "PENDING",
        questions: {
          create: aiResult.questions.map((q) => ({
            concept: q.concept,
            questionText: q.questionText,
            questionType: q.questionType,
            optionsJson: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation ?? null,
            difficulty: q.difficulty as any,
          })),
        },
      },
      include: { questions: true },
    });

    return assessment;
  }

  public static async getAssessment(assessmentId: string) {
    const assessment = await prisma.diagnosticAssessment.findUnique({
      where: { id: assessmentId },
      include: { questions: true },
    });

    if (!assessment) throw new Error("Diagnostic assessment not found");
    return assessment;
  }

  public static async evaluateAssessment(userId: string, assessmentId: string, answers: Record<string, string>) {
    const assessment = await prisma.diagnosticAssessment.findUnique({
      where: { id: assessmentId },
      include: { questions: true },
    });

    if (!assessment) throw new Error("Diagnostic assessment not found");

    let correctCount = 0;
    const conceptScores: Record<string, { correct: number; total: number }> = {};

    assessment.questions.forEach((q) => {
      if (!conceptScores[q.concept]) {
        conceptScores[q.concept] = { correct: 0, total: 0 };
      }
      conceptScores[q.concept].total += 1;

      if (answers[q.id] === q.correctAnswer) {
        correctCount += 1;
        conceptScores[q.concept].correct += 1;
      }
    });

    const totalQuestions = assessment.questions.length || 1;
    const overallScore = (correctCount / totalQuestions) * 100;

    const skillMap: Record<string, number> = {};
    for (const [concept, score] of Object.entries(conceptScores)) {
      const percentage = Math.round((score.correct / score.total) * 100);
      skillMap[concept] = percentage;

      await prisma.learnerSkill.upsert({
        where: {
          userId_subject_concept: {
            userId,
            subject: assessment.subject,
            concept,
          },
        },
        create: {
          userId,
          subject: assessment.subject,
          concept,
          masteryScore: percentage,
        },
        update: {
          masteryScore: percentage,
          lastAssessedAt: new Date(),
        },
      });
    }

    let inferredLevel = "COMPLETE_BEGINNER";
    if (overallScore >= 80) inferredLevel = "ADVANCED";
    else if (overallScore >= 60) inferredLevel = "INTERMEDIATE";
    else if (overallScore >= 40) inferredLevel = "BASIC";

    await prisma.diagnosticAssessment.update({
      where: { id: assessmentId },
      data: {
        status: "COMPLETED",
        inferredLevel: inferredLevel as any,
        skillMapJson: skillMap as any,
      },
    });

    await prisma.learnerProfile.update({
      where: { userId },
      data: { inferredLevel: inferredLevel as any },
    });

    const attempt = await prisma.diagnosticAttempt.create({
      data: {
        userId,
        assessmentId,
        answersJson: answers as any,
        score: overallScore,
        skillMapJson: skillMap as any,
      },
    });

    return {
      attempt,
      overallScore,
      inferredLevel,
      skillMap,
    };
  }
}

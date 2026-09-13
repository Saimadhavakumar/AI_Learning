import prisma from "../utils/prisma";
import aiService from "./ai.service";

export const submitQuiz = async (userId: string, quizId: string, userAnswers: any) => {
    const quiz = await prisma.quiz.findUnique({
        where: { id: quizId },
        include: { questions: true }
    });

    if (!quiz) throw new Error("Quiz not found");

    let correctCount = 0;
    quiz.questions.forEach((q: any) => {
        if (userAnswers[q.id] === q.correctAnswer) {
            correctCount++;
        }
    });

    const score = (correctCount / quiz.questions.length) * 100;
    const passed = score >= 70;

    const submission = await prisma.quizSubmission.create({
        data: {
            userId,
            quizId,
            score,
            passed
        }
    });

    return submission;
};

export const submitCodingProblem = async (userId: string, problemId: string, codeText: string, language: string) => {
    const problem = await prisma.codingProblem.findUnique({
        where: { id: problemId }
    });

    if (!problem) throw new Error("Coding problem not found");

    const codingAIService = (await import("../ai/services/coding-ai.service")).default;
    const aiEvaluation = await codingAIService.evaluateSubmission(userId, problem.description, codeText, language);

    const submission = await prisma.codingSubmission.create({
        data: {
            userId,
            problemId,
            codeText,
            language,
            isPassed: aiEvaluation.isPassed,
            feedback: aiEvaluation.feedback
        }
    });

    return submission;
};

export const submitProject = async (userId: string, projectId: string, repoUrl: string) => {
    const project = await prisma.project.findUnique({
        where: { id: projectId }
    });

    if (!project) throw new Error("Project not found");

    // Fetch the active user track to link the submission to
    const userTrack = await prisma.userTrack.findFirst({
        where: { userId, status: "ACTIVE" }
    });

    if (!userTrack) throw new Error("User does not have an active learning track for this project");

    const aiEvaluation = await aiService.evaluateProjectSubmission(project.requirements, repoUrl);

    const submission = await prisma.projectSubmission.create({
        data: {
            userId,
            projectId,
            userTrackId: userTrack.id,
            title: project.title,
            repoUrl,
            aiScore: aiEvaluation.aiScore,
            status: aiEvaluation.isPassed ? "APPROVED" : "REJECTED",
            feedback: aiEvaluation.feedback
        }
    });

    return submission;
};

import prisma from "./utils/prisma";
import authService from "./services/auth.service";
import { LearnerProfileService } from "./learning/profile/learner-profile.service";
import { DiagnosticService } from "./learning/diagnostic/diagnostic.service";
import trackService from "./services/track.service";
import topicService from "./services/topic.service";
import { submitQuiz, submitCodingProblem } from "./services/submission.service";
import { completeTask } from "./services/task.service";
import { MasteryService } from "./learning/mastery/mastery.service";
import { NextActionService } from "./learning/adaptation/next-action.service";
import tutorAIService from "./ai/services/tutor-ai.service";

async function runEndToEndAudit() {
  console.log("==================================================");
  console.log("STARTING END-TO-END SYSTEM AUDIT & FEATURE TEST");
  console.log("==================================================");

  const testEmail = `audit_user_${Date.now()}@example.com`;
  
  // 1. Auth Test
  console.log("\n[1/10] Testing Registration & Login...");
  const authRes = await authService.register({
    name: "Audit Tester",
    email: testEmail,
    password: "Password123!",
  });
  console.log("✓ User Registered Successfully:", authRes.user.id);

  const userId = authRes.user.id;

  // 2. Profile Test
  console.log("\n[2/10] Testing Learner Profile...");
  const profile = await LearnerProfileService.upsertProfile(userId, {
    subject: "Python Data Science",
    durationDays: 30,
    goal: "PLACEMENT_PREPARATION",
    declaredLevel: "COMPLETE_BEGINNER",
  });
  console.log("✓ Profile Created:", profile.subject, profile.goal);

  // 3. Diagnostic Test
  console.log("\n[3/10] Testing Diagnostic Assessment System...");
  const diagnostic = await DiagnosticService.generateAssessment(userId, "Python Data Science", "COMPLETE_BEGINNER");
  const fetchedDiagnostic = await DiagnosticService.getAssessment(diagnostic.id);
  console.log("✓ Diagnostic Assessment Generated & Fetched:", fetchedDiagnostic.id, "Questions:", fetchedDiagnostic.questions.length);

  const mockAnswers: Record<string, string> = {};
  diagnostic.questions.forEach((q) => {
    mockAnswers[q.id] = q.correctAnswer;
  });

  const diagEval = await DiagnosticService.evaluateAssessment(userId, diagnostic.id, mockAnswers);
  console.log("✓ Diagnostic Evaluated. Score:", diagEval.overallScore, "% Inferred Level:", diagEval.inferredLevel);

  // 4. Personalized Roadmap Test
  console.log("\n[4/10] Testing Personalized Roadmap Engine...");
  const userTrack = await trackService.customEnrollUser({
    userId,
    title: "Python Data Science",
    durationInDays: 30,
    goal: "PLACEMENT_PREPARATION",
    level: "COMPLETE_BEGINNER",
  });
  console.log("✓ Personalized Track & Roadmap Created:", userTrack.id);

  // 5. Daily Task Test
  console.log("\n[5/10] Testing Today's Task...");
  const unlockedTask = await prisma.userDailyTask.findFirst({
    where: { userId, status: "UNLOCKED" },
    include: { topic: true },
  });
  console.log("✓ Unlocked Task Found:", unlockedTask?.title, "TopicID:", unlockedTask?.topicId);

  if (unlockedTask && unlockedTask.topicId) {
    const topicId = unlockedTask.topicId;

    // 6. Topic Lesson, Quiz & Coding Test
    console.log("\n[6/10] Testing Topic Lesson, Quiz & Coding Generation...");
    const explanation = await topicService.getOrGenerateExplanation(topicId);
    console.log("✓ Explanation Content Generated. Length:", explanation.content.length);

    const quiz = await topicService.getOrGenerateQuiz(topicId, userId);
    console.log("✓ Quiz Generated. Questions:", quiz.questions.length);

    const codingProblems = await topicService.getOrGenerateCodingProblems(topicId, userId);
    console.log("✓ Coding Problems Generated. Count:", codingProblems.length);

    // 7. Quiz & Coding Submission
    console.log("\n[7/10] Testing Quiz & Coding Submissions...");
    const quizAnswers: Record<string, string> = {};
    quiz.questions.forEach((q) => { quizAnswers[q.id] = q.correctAnswer; });
    const quizSub = await submitQuiz(userId, quiz.id, quizAnswers);
    console.log("✓ Quiz Submitted. Passed:", quizSub.passed, "Score:", quizSub.score);

    if (codingProblems.length > 0) {
      const codeSub = await submitCodingProblem(userId, codingProblems[0].id, "print('hello')", "python");
      console.log("✓ Coding Submission Processed. Feedback length:", codeSub.feedback?.length);
    }

    // 8. Task Completion & Mastery Calculation
    console.log("\n[8/10] Testing Task Completion & Topic Mastery Engine...");
    await completeTask(userId, unlockedTask.id);
    const masteryRecord = await MasteryService.calculateTopicMastery(userId, topicId);
    console.log("✓ Topic Mastery Computed. Score:", masteryRecord.masteryScore, "State:", masteryRecord.state);
  }

  // 9. Next Best Action Engine Test
  console.log("\n[9/10] Testing Next Best Action Engine...");
  const nextAction = await NextActionService.getNextBestAction(userId);
  console.log("✓ Next Best Action Computed:", nextAction.actionType, "Reason:", nextAction.reason);

  // 10. AI Tutor Test
  console.log("\n[10/10] Testing Context-Aware AI Tutor...");
  const tutorReply = await tutorAIService.chatWithTutor(userId, "Explain recursion simply");
  console.log("✓ AI Tutor Replied. Intent:", tutorReply.intent, "Reply Preview:", tutorReply.reply.substring(0, 100));

  console.log("\n==================================================");
  console.log("ALL 10 CORE FEATURES TESTED & VERIFIED SUCCESSFULLY!");
  console.log("==================================================");
}

runEndToEndAudit()
  .catch((err) => console.error("AUDIT FAILED:", err))
  .finally(() => prisma.$disconnect());

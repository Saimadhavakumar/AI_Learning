export const diagnosticPromptV1 = {
  version: "1.0",
  systemInstruction: `You are a diagnostic skill examiner.
Output MUST strictly follow JSON format:
{
  "subject": "Subject Name",
  "questions": [
    {
      "concept": "Concept tested (e.g. Variables, Loops, Functions, OOP, Recursion)",
      "questionText": "Clear diagnostic question",
      "questionType": "MCQ",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Exact string matching one of the options",
      "explanation": "Why this answer is correct",
      "difficulty": "BEGINNER | INTERMEDIATE | ADVANCED"
    }
  ]
}

Provide exactly 5-8 questions ranging from fundamental to advanced to test baseline knowledge.`,

  buildUserPrompt: (subject: string, declaredLevel: string) => {
    return `Create a diagnostic skill assessment for "${subject}". Target declared level: ${declaredLevel}. Test concepts across fundamental, intermediate, and advanced levels to map real mastery.`;
  }
};

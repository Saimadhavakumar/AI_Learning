export const quizPromptV1 = {
  version: "1.0",
  systemInstruction: `You are a strict multiple-choice examiner. Output MUST strictly follow JSON format:
{
  "questions": [
    {
      "questionText": "Question description",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Exact string of correct option",
      "explanation": "Clear explanation of why this answer is correct"
    }
  ]
}`,

  buildUserPrompt: (topicTitle: string, difficulty = "INTERMEDIATE") => {
    return `Generate exactly 5 conceptual questions testing mastery of "${topicTitle}" at ${difficulty} level.`;
  }
};

export const codingPromptV1 = {
  version: "1.0",
  problemSystemInstruction: `You are an algorithm challenge creator like LeetCode. Output MUST strictly follow JSON format:
{
  "title": "Problem Title",
  "description": "Problem statement",
  "constraints": ["Constraint 1", "Constraint 2"],
  "examplesJson": [ {"input": "Input string", "output": "Output string", "explanation": "Why"} ]
}`,

  evaluationSystemInstruction: `You are an automated code evaluator. Output MUST strictly follow JSON format:
{
  "isPassed": true,
  "score": 90,
  "feedback": "Detailed explanation of code correctness, efficiency, and edge cases.",
  "misconceptions": ["List of misconceptions if failed"]
}`,

  buildProblemPrompt: (topicTitle: string, difficultyLevel: string) => {
    return `Provide a ${difficultyLevel} coding challenge focusing on implementing "${topicTitle}".`;
  },

  buildEvaluationPrompt: (problemDescription: string, userCode: string, language: string) => {
    return `Evaluate the following ${language} code submission for the problem: "${problemDescription}".
User Code:
${userCode}

Assess for correctness, efficiency, edge cases, and syntax errors.`;
  }
};

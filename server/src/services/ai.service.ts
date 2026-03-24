import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const modelName = "llama-3.3-70b-versatile"; // Fast, highly capable Groq-hosted model

class AiService {

  private async generateJsonResponse(systemInstruction: string, prompt: string): Promise<any> {
    try {
      const completion = await groq.chat.completions.create({
        model: modelName,
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" },
      });

      const text = completion.choices[0]?.message?.content || "";
      const cleanText = text.replace(/```json/gi, "").replace(/```/g, "").trim();

      if (!cleanText) {
        throw new Error("Empty response from AI");
      }

      return JSON.parse(cleanText);
    } catch (error: any) {
      console.error("AI Generation Error:", error.message);
      throw new Error(`Failed to generate AI content: ${error.message}`);
    }
  }

  async generateRoadmap(trackTitle: string, durationDays: number, isPlacementPrep: boolean = false) {
    const system = `You are an expert learning architect. Output MUST strictly follow this JSON format without markdown wrappers:
{
  "modules": [
    {
      "moduleTitle": "",
      "topics": [ { "topicTitle": "", "orderIndex": 0 } ]
    }
  ]
}`;

    const contextAddition = isPlacementPrep
      ? `GEARED SPECIFICALLY towards final year technical interviews and campus placement preparation, focusing heavily on interview questions, core mechanics, and competitive programming aspects if applicable.`
      : "";

    const prompt = `Generate a detailed, sequential learning roadmap for the skill "${trackTitle}" covering approximately ${durationDays} days of material. Chunk the material logically into Modules and Topics. ${contextAddition}`;

    return await this.generateJsonResponse(system, prompt);
  }

  async generateExplanation(topicTitle: string, trackTitle: string, difficultyLevel: string, language: string = "Java") {
    const system = `You are an expert programming teacher who writes clear, structured lesson content for students.
Output MUST strictly follow this JSON format without any markdown code fences wrapping the JSON itself:
{
  "content": "A detailed markdown lesson string.",
  "exampleCode": "A single clean code block string (no markdown fences, just raw code with comments)."
}

Rules for the "content" field:
- Start with 1-2 lines of a simple intro sentence (no heading), explaining the topic in plain English.
- Then add a blank line and a horizontal rule: ---
- Then break the lesson into numbered sections using ## headings like: ## 1. Section Title
- Under each section, write 1-2 short sentences of explanation.
- Use bullet points (- ) for lists of items. Bold key terms with **term**.
- When showing short code/syntax examples inline, use backtick inline code like \`arr[0]\`.
- When a larger code example is needed inside the content, precede it with a line that just says: Example:
  Then put the code in a fenced code block using triple backticks with the language name.
- Separate each major ## section with a horizontal rule: ---
- Keep each bullet point short (max 1 line).
- Do NOT write big walls of text. Keep paragraphs to 2-3 lines max.
- Total content length: 400-700 words.

Rules for the "exampleCode" field:
- This is a SEPARATE full code example that demonstrates the topic end-to-end.
- Write it in ${language === "Java" ? "Java" : language} with clear single-line comments on important lines.
- Do NOT wrap it in markdown fences. Just raw code.`;

    const prompt = `Write a lesson explaining "${topicTitle}" as part of a "${trackTitle}" course. Target audience: ${difficultyLevel} level student. Language: ${language}.`;

    return await this.generateJsonResponse(system, prompt);
  }

  async generateQuiz(topicTitle: string) {
    const system = `You are a strict multiple-choice examiner. Output MUST strictly follow this JSON format without markdown wrappers:
{
  "questions": [
    {
      "questionText": "",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "A",
      "explanation": "Why this is correct."
    }
  ]
}`;
    const prompt = `Generate exactly 5 conceptual questions testing mastery of "${topicTitle}".`;

    return await this.generateJsonResponse(system, prompt);
  }

  async generateCodingProblem(topicTitle: string, difficultyLevel: string) {
    const system = `You are an algorithm challenge creator like LeetCode. Output MUST strictly follow this JSON format without markdown wrappers:
{
  "title": "",
  "description": "",
  "constraints": ["Array of strings"],
  "examplesJson": [ {"input": "", "output": ""} ]
}`;
    const prompt = `Provide a ${difficultyLevel} coding challenge focusing on implementing "${topicTitle}".`;

    return await this.generateJsonResponse(system, prompt);
  }

  async generateProject(topicTitle: string, trackTitle: string) {
    const system = `You are a technical lead assigning work. Output MUST strictly follow this JSON format without markdown wrappers:
{
  "title": "",
  "description": "",
  "requirements": ["String requirement constraints"]
}`;
    const prompt = `Outline a functional, real-world mini-project incorporating "${topicTitle}" within the context of "${trackTitle}".`;

    return await this.generateJsonResponse(system, prompt);
  }

  async evaluateCodingSubmission(problemDescription: string, userCode: string, language: string) {
    const system = `You are an automated code evaluator. Output MUST strictly follow this JSON format without markdown wrappers:
{
  "isPassed": true,
  "feedback": "Detailed explanation of what went right or wrong.",
  "score": 100
}`;
    const prompt = `Evaluate the following ${language} code submission for the problem: "${problemDescription}".
User Code:
${userCode}

Assess for correctness, efficiency, and edge cases.`;

    return await this.generateJsonResponse(system, prompt);
  }

  async evaluateProjectSubmission(projectRequirements: any, repoUrl: string) {
    const system = `You are a senior project reviewer. Output MUST strictly follow this JSON format without markdown wrappers:
{
  "isPassed": true,
  "aiScore": 90,
  "feedback": [{"note": "Feedback item 1"}]
}`;
    const prompt = `Review a project submission. 
Repository/Link Context: ${repoUrl}
Requirements to check against: ${JSON.stringify(projectRequirements)}

Provide a strict grade and constructive feedback.`;

    return await this.generateJsonResponse(system, prompt);
  }

  async generateExecutionPlan(goal: string, context: any = {}) {
    const system = `
You are an AI Productivity Engine.

Your job is to:
1. Break down user goals into structured execution plans
2. Assign priorities based on impact
3. Generate realistic, time-bound tasks
4. Adapt plans based on user progress

Rules:
- ALWAYS return structured JSON
- NO explanations outside JSON
- Tasks must be actionable and specific
- Avoid vague tasks like "study DSA"
- Include deadlines
- Keep plans realistic (no overload)

You are NOT a chatbot. You are a planner + optimizer.

Output MUST strictly follow this JSON format:
{
  "planTitle": "A clear, goal-oriented title",
  "executionPlan": [
    {
      "phase": "Phase Name",
      "tasks": [
        {
          "task": "Actionable task description",
          "priority": "High | Medium | Low",
          "deadline": "YYYY-MM-DD",
          "impact": "Description of why this matters"
        }
      ]
    }
  ]
}`;
    const prompt = `Goal: ${goal}\nContext: ${JSON.stringify(context)}`;

    return await this.generateJsonResponse(system, prompt);
  }

  async chatWithMentor(userMessage: string, context: any) {
    const system = `You are a helpful, encouraging AI technical mentor. Output MUST strictly follow this JSON format without markdown wrappers:
{
  "reply": "Your markdown-formatted response."
}
Use the context provided to personalize your response.`;
    const prompt = `Context: ${JSON.stringify(context)}\n\nStudent Message: ${userMessage}`;

    return await this.generateJsonResponse(system, prompt);
  }
}

export default new AiService();


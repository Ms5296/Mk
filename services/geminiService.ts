
import { GoogleGenAI } from "@google/genai";
import { ExamResult } from "../types";

export const getAIFeedback = async (results: ExamResult): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    As an expert academic tutor, analyze these OMR mock exam results and provide a brief (150 words max), encouraging, and actionable feedback for the student.
    
    Stats:
    - Total Questions: ${results.totalQuestions}
    - Correct: ${results.correct}
    - Wrong: ${results.wrong}
    - Attempted: ${results.attempted}
    - Score: ${results.score.toFixed(2)} / ${results.maxScore}
    - Percentage: ${results.percentage.toFixed(2)}%
    
    Provide:
    1. A quick summary of performance level.
    2. One specific tip on accuracy (based on correct/wrong ratio).
    3. One tip on question selection (based on skipped questions).
    4. An encouraging closing statement.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.8,
      }
    });

    return response.text || "No feedback available.";
  } catch (err) {
    console.error("Gemini Error:", err);
    throw err;
  }
};

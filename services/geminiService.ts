
import { GoogleGenAI, Type, Chat, GenerateContentResponse } from "@google/genai";
import { ExplanationLevel, QuizQuestion } from '../types';
import { GEMINI_TEXT_MODEL, GEMINI_IMAGE_MODEL } from '../constants';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const quizSchema = {
  type: Type.OBJECT,
  properties: {
    quiz: {
      type: Type.ARRAY,
      description: "An array of multiple-choice questions.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "The question text." },
          options: {
            type: Type.ARRAY,
            description: "An array of 4 possible answers.",
            items: { type: Type.STRING },
          },
          correctAnswer: { type: Type.STRING, description: "The correct answer from the options." },
          explanation: { type: Type.STRING, description: "A brief explanation for why the answer is correct." }
        },
        required: ["question", "options", "correctAnswer", "explanation"],
      },
    },
  },
  required: ["quiz"],
};

export const generateExplanation = async (topic: string, level: ExplanationLevel): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: `Explain the topic: "${topic}"`,
      config: {
        systemInstruction: `You are an expert educator. Your role is to explain complex technical and scientific topics clearly and concisely. Adapt your explanation for ${level}. Use markdown for formatting.`,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating explanation:", error);
    return "Sorry, I couldn't generate an explanation for that topic. Please try again.";
  }
};

export const createChatSession = (): Chat => {
  return ai.chats.create({
    model: GEMINI_TEXT_MODEL,
    config: {
      systemInstruction: 'You are a helpful and friendly B.Tech study assistant. The user has asked for an explanation on a topic and now has follow-up questions. Answer them clearly and concisely.',
    },
  });
};

export const sendMessageToChatStream = async (chat: Chat, message: string) => {
  try {
    return await chat.sendMessageStream({ message });
  } catch (error) {
    console.error("Error sending chat message:", error);
    throw new Error("Failed to send message to chat.");
  }
};

export const generateQuiz = async (topic: string): Promise<QuizQuestion[]> => {
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: `Generate a 5-question multiple-choice quiz about the core concepts of "${topic}". The questions should be challenging for a B.Tech student. Ensure there are 4 options for each question.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
      }
    });
    
    const jsonStr = response.text.trim();
    const parsed = JSON.parse(jsonStr);
    return parsed.quiz || [];
  } catch (error) {
    console.error("Error generating quiz:", error);
    return [];
  }
};

export const generateImage = async (prompt: string): Promise<string | null> => {
    try {
        const response = await ai.models.generateImages({
            model: GEMINI_IMAGE_MODEL,
            prompt: `A clean, educational, abstract visualization for a B.Tech student about: "${prompt}". Minimalist, tech-style vector art.`,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        }
        return null;
    } catch (error) {
        console.error("Error generating image:", error);
        return null;
    }
};

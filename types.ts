
import type { Chat } from '@google/genai';

export enum ViewMode {
  IDLE = 'IDLE',
  EXPLAIN = 'EXPLAIN',
  CHAT = 'CHAT',
  QUIZ = 'QUIZ',
  IMAGE = 'IMAGE',
}

export enum ExplanationLevel {
  KID = 'a 5-year-old kid',
  HIGHSCHOOL = 'a high school student',
  BTECH = 'a fellow B.Tech student',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface AppState {
  topic: string;
  view: ViewMode;
  explanation: string;
  explanationLevel: ExplanationLevel;
  quiz: QuizQuestion[];
  chatHistory: ChatMessage[];
  chatSession: Chat | null;
  generatedImageUrl: string | null;
  isLoading: boolean;
  error: string | null;
}

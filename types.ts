
export interface QuestionOptions {
  a: string;
  b: string;
  c: string;
  d: string;
}

export interface Question {
  id: number;
  question: string;
  options: QuestionOptions;
  answer: string;
}

export interface User {
  name: string;
  email: string;
}

export type QuizYear = '2023' | '2025';

export interface QuizResult {
  score: number;
  total: number;
  responses: Record<number, string>;
  year: QuizYear;
}

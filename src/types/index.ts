export type Difficulty = "easy" | "medium" | "hard";
export type Operation = "add" | "subtract" | "multiply" | "divide";

export interface QuestionTemplate {
  id: string;
  template: string;
  solution_template: string;
  operation: Operation;
  difficulty: Difficulty;
  created_at: string;
}

export interface Quiz {
  id: string;
  user_id: string;
  score: number;
  total: number;
  difficulty: Difficulty;
  created_at: string;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  template_id: string;
  template: string;
  x: number;
  y: number;
  correct_answer: number;
  user_answer: number | null;
  is_correct: boolean;
  solution_template: string;
  created_at: string;
}

export interface QuizWithQuestions extends Quiz {
  questions: QuizQuestion[];
}

export interface GenerateQuestionInput {
  template: QuestionTemplate;
  difficulty: Difficulty;
}

export interface GeneratedQuestion {
  template_id: string;
  template: string;
  solution_template: string;
  x: number;
  y: number;
  correct_answer: number;
}

export interface SubmitAnswerInput {
  question_index: number;
  user_answer: number;
}

export interface QuizStats {
  total_quizzes: number;
  total_correct: number;
  total_answered: number;
  accuracy: number;
  best_streak: number;
  recent_quizzes: Quiz[];
}

export interface Profile {
  id: string;
  is_admin: boolean;
  created_at: string;
}

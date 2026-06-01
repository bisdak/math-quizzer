import { createClient } from "@/lib/supabase/server";
import { Quiz, QuizQuestion, QuizWithQuestions, Difficulty } from "@/types";

export async function createQuiz(
  difficulty: Difficulty,
  score: number,
  total: number
): Promise<Quiz> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("quizzes")
    .insert({
      user_id: user.id,
      difficulty,
      score,
      total,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating quiz:", error);
    throw error;
  }

  return data;
}

export async function createQuizQuestions(
  questions: Omit<QuizQuestion, "id" | "created_at">[]
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.from("quiz_questions").insert(questions);

  if (error) {
    console.error("Error creating quiz questions:", error);
    throw error;
  }
}

export async function getQuizById(id: string): Promise<QuizWithQuestions | null> {
  const supabase = await createClient();

  const { data: quiz, error: quizError } = await supabase
    .from("quizzes")
    .select("*")
    .eq("id", id)
    .single();

  if (quizError) {
    console.error("Error fetching quiz:", quizError);
    return null;
  }

  const { data: questions, error: questionsError } = await supabase
    .from("quiz_questions")
    .select("*")
    .eq("quiz_id", id)
    .order("created_at", { ascending: true });

  if (questionsError) {
    console.error("Error fetching quiz questions:", questionsError);
    return null;
  }

  return { ...quiz, questions: questions || [] };
}

export async function getUserQuizzes(): Promise<Quiz[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quizzes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching quizzes:", error);
    throw error;
  }

  return data || [];
}

export async function getUserStats() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { data: quizzes, error } = await supabase
    .from("quizzes")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching stats:", error);
    throw error;
  }

  const allQuizzes = quizzes || [];
  const totalQuizzes = allQuizzes.length;
  const totalCorrect = allQuizzes.reduce((sum, q) => sum + q.score, 0);
  const totalAnswered = allQuizzes.reduce((sum, q) => sum + q.total, 0);
  const accuracy = totalAnswered > 0 ? (totalCorrect / totalAnswered) * 100 : 0;

  let bestStreak = 0;
  let currentStreak = 0;
  for (const quiz of allQuizzes) {
    if (quiz.score === quiz.total) {
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  }

  return {
    total_quizzes: totalQuizzes,
    total_correct: totalCorrect,
    total_answered: totalAnswered,
    accuracy: Math.round(accuracy * 10) / 10,
    best_streak: bestStreak,
    recent_quizzes: allQuizzes.slice(0, 10),
  };
}

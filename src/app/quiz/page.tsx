"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { generateQuestion, formatQuestion } from "@/lib/questions";
import { QuestionTemplate, GeneratedQuestion, Difficulty } from "@/types";
import Header from "@/components/Header";
import QuizQuestion from "@/components/QuizQuestion";
import ScoreBar from "@/components/ScoreBar";

export default function QuizPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const difficulty = (searchParams.get("difficulty") || "easy") as Difficulty;

  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadQuestions() {
      const supabase = createClient();

      const { data: templates, error } = await supabase
        .from("question_templates")
        .select("*")
        .eq("difficulty", difficulty);

      if (error || !templates || templates.length === 0) {
        console.error("Error loading templates:", error);
        return;
      }

      const shuffled = [...templates].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, 10);

      const generated = selected.map((t: QuestionTemplate) =>
        generateQuestion(t, difficulty)
      );

      setQuestions(generated);
      setAnswers(new Array(generated.length).fill(""));
      setLoading(false);
    }

    loadQuestions();
  }, [difficulty]);

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    let score = 0;
    const questionData = questions.map((q, i) => {
      const userAnswer = parseInt(answers[i], 10);
      const isCorrect = !isNaN(userAnswer) && userAnswer === q.correct_answer;
      if (isCorrect) score++;

      return {
        quiz_id: "",
        template_id: q.template_id,
        template: q.template,
        x: q.x,
        y: q.y,
        correct_answer: q.correct_answer,
        user_answer: isNaN(userAnswer) ? null : userAnswer,
        is_correct: isCorrect,
        solution_template: q.solution_template,
      };
    });

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert({
        user_id: user.id,
        difficulty,
        score,
        total: questions.length,
      })
      .select()
      .single();

    if (quizError) {
      console.error("Error creating quiz:", quizError);
      setSubmitting(false);
      return;
    }

    const questionsWithQuizId = questionData.map((q) => ({
      ...q,
      quiz_id: quiz.id,
    }));

    const { error: questionsError } = await supabase
      .from("quiz_questions")
      .insert(questionsWithQuizId);

    if (questionsError) {
      console.error("Error saving questions:", questionsError);
    }

    router.push(`/results/${quiz.id}`);
  };

  const answeredCount = answers.filter((a) => a !== "").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <Header />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center text-slate-600 dark:text-slate-400">
            Loading questions...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 capitalize">
            {difficulty} Quiz
          </h2>
          <ScoreBar current={answeredCount} total={questions.length} />
        </div>

        <div className="space-y-4 mb-8">
          {questions.map((q, i) => (
            <QuizQuestion
              key={i}
              index={i}
              template={q.template}
              x={q.x}
              y={q.y}
              userAnswer={answers[i]}
              onAnswerChange={handleAnswerChange}
            />
          ))}
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleSubmit}
            disabled={answeredCount === 0 || submitting}
            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
          >
            {submitting ? "Submitting..." : "Submit Answers"}
          </button>
        </div>
      </main>
    </div>
  );
}

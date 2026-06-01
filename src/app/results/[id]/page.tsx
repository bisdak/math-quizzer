import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { getQuizById } from "@/lib/quizzes";
import { formatQuestion, formatSolution } from "@/lib/questions";

interface ResultsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ResultsPage({ params }: ResultsPageProps) {
  const { id } = await params;
  const quiz = await getQuizById(id);

  if (!quiz) {
    notFound();
  }

  const accuracy = Math.round((quiz.score / quiz.total) * 100);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-8 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            Quiz Results
          </h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {quiz.score}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                Correct
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 dark:text-white">
                {quiz.total}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                Total
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {accuracy}%
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                Accuracy
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          {quiz.questions.map((q, i) => {
            const questionText = formatQuestion(q.template, q.x, q.y);
            const solution = formatSolution(
              q.solution_template,
              q.x,
              q.y,
              q.correct_answer
            );

            return (
              <div
                key={q.id}
                className={`bg-white dark:bg-slate-800 rounded-xl border p-6 ${
                  q.is_correct
                    ? "border-green-200 dark:border-green-800"
                    : "border-red-200 dark:border-red-800"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      q.is_correct
                        ? "bg-green-100 dark:bg-green-900/30"
                        : "bg-red-100 dark:bg-red-900/30"
                    }`}
                  >
                    <span
                      className={`text-sm font-bold ${
                        q.is_correct
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {q.is_correct ? "✓" : "✗"}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 dark:text-white mb-2">
                      {questionText}
                    </p>
                    <div className="text-sm space-y-1">
                      <p className="text-slate-600 dark:text-slate-400">
                        Your answer:{" "}
                        <span
                          className={`font-medium ${
                            q.is_correct
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {q.user_answer ?? "No answer"}
                        </span>
                      </p>
                      {!q.is_correct && (
                        <p className="text-slate-600 dark:text-slate-400">
                          Correct answer:{" "}
                          <span className="font-medium text-green-600 dark:text-green-400">
                            {q.correct_answer}
                          </span>
                        </p>
                      )}
                      <p className="text-slate-500 dark:text-slate-500">
                        Solution: {solution}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center gap-4">
          <Link
            href={`/quiz?difficulty=${quiz.difficulty}`}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors"
          >
            Try Again
          </Link>
          <Link
            href="/"
            className="px-6 py-3 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium rounded-lg transition-colors"
          >
            New Quiz
          </Link>
        </div>
      </main>
    </div>
  );
}

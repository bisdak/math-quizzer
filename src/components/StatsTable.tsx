import { Quiz } from "@/types";
import Link from "next/link";

interface StatsTableProps {
  quizzes: Quiz[];
}

const difficultyColors: Record<string, string> = {
  easy: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  medium:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  hard: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export default function StatsTable({ quizzes }: StatsTableProps) {
  if (quizzes.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500 dark:text-slate-400">
        No quizzes yet. Start one now!
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Date
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Difficulty
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Score
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Accuracy
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              Details
            </th>
          </tr>
        </thead>
        <tbody>
          {quizzes.map((quiz) => {
            const accuracy = Math.round((quiz.score / quiz.total) * 100);
            const date = new Date(quiz.created_at).toLocaleDateString();

            return (
              <tr
                key={quiz.id}
                className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <td className="py-3 px-4 text-sm text-slate-900 dark:text-white">
                  {date}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${difficultyColors[quiz.difficulty]}`}
                  >
                    {quiz.difficulty}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm font-medium text-slate-900 dark:text-white">
                  {quiz.score} / {quiz.total}
                </td>
                <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">
                  {accuracy}%
                </td>
                <td className="py-3 px-4">
                  <Link
                    href={`/results/${quiz.id}`}
                    className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                  >
                    View
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

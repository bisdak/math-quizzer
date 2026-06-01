import Header from "@/components/Header";
import StatsTable from "@/components/StatsTable";
import { getUserStats } from "@/lib/quizzes";

export default async function StatsPage() {
  let stats;
  try {
    stats = await getUserStats();
  } catch {
    stats = {
      total_quizzes: 0,
      total_correct: 0,
      total_answered: 0,
      accuracy: 0,
      best_streak: 0,
      recent_quizzes: [],
    };
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
          Your Stats
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center">
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.total_quizzes}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Total Quizzes
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.accuracy}%
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Accuracy
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {stats.best_streak}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Best Streak
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats.total_correct}/{stats.total_answered}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Correct/Total
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Quizzes
            </h3>
          </div>
          <StatsTable quizzes={stats.recent_quizzes} />
        </div>
      </main>
    </div>
  );
}

import Link from "next/link";
import Header from "@/components/Header";

const difficulties = [
  {
    value: "easy",
    label: "Easy",
    description: "Numbers 1-10, addition & subtraction",
    color: "bg-green-500 hover:bg-green-600",
  },
  {
    value: "medium",
    label: "Medium",
    description: "Numbers 10-50, all operations",
    color: "bg-yellow-500 hover:bg-yellow-600",
  },
  {
    value: "hard",
    label: "Hard",
    description: "Numbers 50-200, all operations",
    color: "bg-red-500 hover:bg-red-600",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Choose Your Difficulty
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Select a difficulty level to start your math quiz
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {difficulties.map((diff) => (
            <Link
              key={diff.value}
              href={`/quiz?difficulty=${diff.value}`}
              className="block bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg transition-shadow"
            >
              <div
                className={`w-12 h-12 ${diff.color} rounded-xl flex items-center justify-center mb-4 transition-colors`}
              >
                <span className="text-xl font-bold text-white">
                  {diff.label[0]}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {diff.label}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {diff.description}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/stats"
            className="inline-block px-6 py-3 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 border border-emerald-600 dark:border-emerald-400 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
          >
            View My Stats
          </Link>
        </div>
      </main>
    </div>
  );
}

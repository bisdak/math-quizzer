interface ScoreBarProps {
  current: number;
  total: number;
}

export default function ScoreBar({ current, total }: ScoreBarProps) {
  const percentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Progress
        </span>
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {current} / {total}
        </span>
      </div>
      <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

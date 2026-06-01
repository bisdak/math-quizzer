"use client";

import { formatQuestion } from "@/lib/questions";

interface QuizQuestionProps {
  index: number;
  template: string;
  x: number;
  y: number;
  userAnswer: string;
  onAnswerChange: (index: number, value: string) => void;
}

export default function QuizQuestion({
  index,
  template,
  x,
  y,
  userAnswer,
  onAnswerChange,
}: QuizQuestionProps) {
  const questionText = formatQuestion(template, x, y);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
      <div className="flex items-start gap-4">
        <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {index + 1}
          </span>
        </div>
        <div className="flex-1">
          <p className="text-slate-900 dark:text-white mb-4 leading-relaxed">
            {questionText}
          </p>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Your answer:
            </label>
            <input
              type="number"
              value={userAnswer}
              onChange={(e) => onAnswerChange(index, e.target.value)}
              className="w-32 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white transition-shadow"
              placeholder="?"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

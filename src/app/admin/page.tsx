"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { createClient } from "@/lib/supabase/client";
import { QuestionTemplate } from "@/types";

export default function AdminPage() {
  const [templates, setTemplates] = useState<QuestionTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function checkAdminAndLoad() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("is_admin")
        .eq("id", user.id)
        .single();

      if (!profile?.is_admin) {
        router.push("/");
        return;
      }

      setIsAdmin(true);

      const { data } = await supabase
        .from("question_templates")
        .select("*")
        .order("difficulty", { ascending: true })
        .order("created_at", { ascending: false });

      setTemplates(data || []);
      setLoading(false);
    }

    checkAdminAndLoad();
  }, [supabase, router]);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const { error } = await supabase
      .from("question_templates")
      .delete()
      .eq("id", id);

    if (!error) {
      setTemplates(templates.filter((t) => t.id !== id));
    }
    setDeleting(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <Header />
        <div className="max-w-6xl mx-auto px-4 py-12 text-center text-slate-500">
          Loading...
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  const grouped = {
    easy: templates.filter((t) => t.difficulty === "easy"),
    medium: templates.filter((t) => t.difficulty === "medium"),
    hard: templates.filter((t) => t.difficulty === "hard"),
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Admin Dashboard
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Manage question templates ({templates.length} total)
            </p>
          </div>
          <Link
            href="/admin/templates/new"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors"
          >
            + Add Template
          </Link>
        </div>

        {(["easy", "medium", "hard"] as const).map((diff) => (
          <div key={diff} className="mb-8">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3 capitalize">
              {diff} ({grouped[diff].length})
            </h3>
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700">
              {grouped[diff].length === 0 ? (
                <p className="px-4 py-3 text-sm text-slate-500">
                  No templates yet
                </p>
              ) : (
                grouped[diff].map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-900 dark:text-white truncate">
                        {t.template}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {t.operation} | {t.solution_template}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(t.id)}
                      disabled={deleting === t.id}
                      className="ml-4 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors disabled:opacity-50"
                    >
                      {deleting === t.id ? "..." : "Delete"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}

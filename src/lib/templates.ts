import { createClient } from "@/lib/supabase/server";
import { QuestionTemplate, Difficulty } from "@/types";

export async function getTemplatesByDifficulty(
  difficulty: Difficulty
): Promise<QuestionTemplate[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("question_templates")
    .select("*")
    .eq("difficulty", difficulty);

  if (error) {
    console.error("Error fetching templates:", error);
    throw error;
  }

  return data || [];
}

export async function getRandomTemplates(
  difficulty: Difficulty,
  count: number
): Promise<QuestionTemplate[]> {
  const templates = await getTemplatesByDifficulty(difficulty);

  const shuffled = [...templates].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

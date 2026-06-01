import { createClient } from "@/lib/supabase/server";
import { QuestionTemplate, Operation, Difficulty } from "@/types";

export async function isAdmin(): Promise<boolean> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  return data?.is_admin ?? false;
}

export async function getAllTemplates(): Promise<QuestionTemplate[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("question_templates")
    .select("*")
    .order("difficulty", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching templates:", error);
    throw error;
  }

  return data || [];
}

export async function createTemplate(
  template: string,
  solutionTemplate: string,
  operation: Operation,
  difficulty: Difficulty
): Promise<QuestionTemplate> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("question_templates")
    .insert({
      template,
      solution_template: solutionTemplate,
      operation,
      difficulty,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating template:", error);
    throw error;
  }

  return data;
}

export async function deleteTemplate(id: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("question_templates")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting template:", error);
    throw error;
  }
}

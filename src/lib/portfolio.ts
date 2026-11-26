import "server-only";
import { connection } from "next/server";
import { createSupabaseClient } from "./supabaseClient";

export interface Project {
  id: number;
  title: string;
  category: string | null;
  image_url: string | null;
  demo_url?: string | null;
}

export const publicProjectFields = "id, title, category, image_url";

export async function readProjectList<T extends Project = Project>(
  supabase: ReturnType<typeof createSupabaseClient>,
  fields = publicProjectFields,
  limit?: number,
) {
  function fetchProjects(columns: string) {
    const query = supabase.from("projects").select(columns)
      .order("id", { ascending: false })
      .abortSignal(AbortSignal.timeout(8000));

    return (limit === undefined ? query : query.limit(limit))
      .overrideTypes<T[], { merge: false }>();
  }

  const { data, error } = await fetchProjects(fields + ", demo_url");
  if (error?.code === "42703" && error.message.includes("demo_url")) {
    const previous = await fetchProjects(fields);
    return { data: previous.data, demoAvailable: false };
  }

  return { data, demoAvailable: true };
}

export async function getProjects(limit?: number): Promise<Project[] | null> {
  await connection();

  try {
    const { data } = await readProjectList(createSupabaseClient(), publicProjectFields, limit);
    return data;
  } catch {
    return null;
  }
}


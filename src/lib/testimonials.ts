import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { createSupabaseClient } from "./supabaseClient";

export const testimonialFields = "id, name, role, feedback, avatar_url";

export interface Testimonial {
  id: number;
  name: string;
  role: string | null;
  feedback: string;
  avatar_url: string | null;
}

interface PublicTestimonial extends Testimonial {
  project?: { title: string } | null;
}

export function isTestimonialMigrationMissing(error: { code: string; message: string } | null) {
  return (error?.code === "42703" && /published_at|sample_key|project_id/.test(error.message))
    || (error?.code === "PGRST200" && error.message.includes("portfolio_testimonials_project_id_fkey"));
}

export const getTestimonials = cache(async (): Promise<PublicTestimonial[]> => {
  await connection();

  try {
    const supabase = createSupabaseClient();
    const query = (columns: string) => supabase.from("testimonials").select(columns)
      .limit(3)
      .abortSignal(AbortSignal.timeout(8000));

    const { data, error } = await query(
      testimonialFields + ", project:projects!portfolio_testimonials_project_id_fkey(title)",
    )
      .not("published_at", "is", null)
      .is("sample_key", null)
      .order("published_at", { ascending: false })
      .order("id", { ascending: false })
      .overrideTypes<PublicTestimonial[], { merge: false }>();

    if (isTestimonialMigrationMissing(error)) {
      const previous = await query(testimonialFields)
        .order("id", { ascending: false })
        .overrideTypes<Testimonial[], { merge: false }>();
      return previous.data ?? [];
    }

    return data ?? [];
  } catch {
    return [];
  }
});

import "server-only";
import { publicProjectFields, type Project } from "@/lib/portfolio";
import { createSupabaseSessionClient } from "@/lib/supabaseSession";

export async function getAdminAccess() {
  const supabase = await createSupabaseSessionClient();
  if (!supabase) return { status: "unconfigured" } as const;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { status: "signed-out" } as const;

  const { data, error } = await supabase.rpc("portfolio_is_admin");
  if (error) return { status: "unavailable" } as const;
  if (data !== true) return { status: "forbidden" } as const;

  return { status: "authorized", supabase } as const;
}

export const projectFields = publicProjectFields + ", image_path";

export type AdminClient = Extract<
  Awaited<ReturnType<typeof getAdminAccess>>, { status: "authorized" }
>["supabase"];

export interface AdminProject extends Project {
  image_path: string | null;
}

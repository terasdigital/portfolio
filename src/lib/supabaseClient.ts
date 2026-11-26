import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./supabaseConfig";

export function createSupabaseClient() {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error("Supabase configuration is missing.");
  }

  return createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

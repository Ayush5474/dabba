"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL, isAuthConfigured } from "@/lib/config";

let client: SupabaseClient | null = null;

/** Browser client. Returns null in setup mode (no keys yet). */
export function getSupabase(): SupabaseClient | null {
  if (!isAuthConfigured) return null;
  client ??= createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
  return client;
}

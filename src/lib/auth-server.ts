import "server-only";
import { isAuthConfigured } from "@/lib/config";
import { getServerSupabase } from "@/lib/supabase/server";

/** Signed-in user for a route handler, or a ready-made error response. */
export async function requireUser() {
  if (!isAuthConfigured) {
    return { error: Response.json({ error: "Accounts are not set up yet" }, { status: 503 }) } as const;
  }
  const supabase = await getServerSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: Response.json({ error: "Please log in" }, { status: 401 }) } as const;
  return { supabase, user: data.user } as const;
}

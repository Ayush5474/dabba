import { requireUser } from "@/lib/auth-server";
import { getAdminSupabase } from "@/lib/supabase/server";

/** Permanently delete the signed-in account, its designs and logos (required by app stores). */
export async function POST() {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const admin = getAdminSupabase();

  const { data: files } = await admin.storage.from("logos").list(auth.user.id, { limit: 1000 });
  if (files?.length) {
    await admin.storage.from("logos").remove(files.map((f) => `${auth.user.id}/${f.name}`));
  }
  const { error } = await admin.auth.admin.deleteUser(auth.user.id);
  if (error) return Response.json({ error: "Could not delete account. Contact support." }, { status: 500 });
  await auth.supabase.auth.signOut();
  return Response.json({ ok: true });
}

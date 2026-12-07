// POST → permanently delete the caller's account, designs and logos (required by the app stores).
import { adminClient, fail, handle, json } from "../_shared/http.ts";

Deno.serve(handle(async ({ user }) => {
  const admin = adminClient();
  const { data: files } = await admin.storage.from("logos").list(user.id, { limit: 1000 });
  if (files?.length) await admin.storage.from("logos").remove(files.map((f) => `${user.id}/${f.name}`));
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return fail("Could not delete account. Contact support.", 500);
  return json({ ok: true });
}));

"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/AuthCard";
import { Alert, Button, Input } from "@/components/ui";
import { getSupabase } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== String(form.get("confirm"))) return setError("Passwords don't match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    await supabase.auth.signOut();
    router.replace("/login?reset=1");
  }

  return (
    <AuthCard title="Set a new password">
      {error && <Alert tone="error">{error}</Alert>}
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input label="New password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <Input label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required />
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save password"}</Button>
      </form>
    </AuthCard>
  );
}

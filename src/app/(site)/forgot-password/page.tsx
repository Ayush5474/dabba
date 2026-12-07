"use client";

import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/AuthCard";
import { Alert, Button, Input } from "@/components/ui";
import { getSupabase } from "@/lib/supabase/client";
import { pageUrl } from "@/lib/config";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setBusy(true);
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: pageUrl("/auth/confirm/?next=/reset-password/"),
    });
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <AuthCard title="Reset password" subtitle="Enter your email and we'll send a link to set a new password.">
      {error && <Alert tone="error">{error}</Alert>}
      {sent ? (
        <Alert tone="success">If an account exists for that email, a reset link is on its way.</Alert>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Input label="Email" name="email" type="email" autoComplete="email" required />
          <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button>
        </form>
      )}
    </AuthCard>
  );
}

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard, safeNext } from "@/components/AuthCard";
import { GuestOnly } from "@/components/RequireAuth";
import { Alert, Button, Input } from "@/components/ui";
import { getSupabase } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim();
    setBusy(true);
    setError(null);
    setUnverified(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password: String(form.get("password")) });
    setBusy(false);
    if (error) {
      if (error.code === "email_not_confirmed") setUnverified(email);
      else setError(error.code === "invalid_credentials" ? "Wrong email or password." : error.message);
      return;
    }
    router.replace(next);
    router.refresh();
  }

  return (
    <GuestOnly next={next}>
    <AuthCard
      title="Log in"
      subtitle={<>New here? <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-medium text-ink underline">Create an account</Link></>}
    >
      {params.get("verified") && <Alert tone="success">Email verified. Log in to continue.</Alert>}
      {params.get("reset") && <Alert tone="success">Password changed. Log in with your new password.</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {unverified && (
        <Alert tone="error">
          Please verify your email first.{" "}
          <Link className="underline" href={`/verify-email?email=${encodeURIComponent(unverified)}`}>Resend the link</Link>
        </Alert>
      )}
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input label="Email" name="email" type="email" autoComplete="email" required />
        <Input label="Password" name="password" type="password" autoComplete="current-password" required />
        <Link href="/forgot-password" className="-mt-1 self-end text-sm text-muted underline">Forgot password?</Link>
        <Button type="submit" disabled={busy}>{busy ? "Logging in…" : "Log in"}</Button>
      </form>
    </AuthCard>
    </GuestOnly>
  );
}

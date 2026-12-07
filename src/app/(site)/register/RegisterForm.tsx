"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthCard, safeNext } from "@/components/AuthCard";
import { GuestOnly } from "@/components/RequireAuth";
import { Alert, Button, Input } from "@/components/ui";
import { getSupabase } from "@/lib/supabase/client";
import { pageUrl } from "@/lib/config";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== String(form.get("confirm"))) return setError("Passwords don't match.");

    setBusy(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: String(form.get("name")).trim() },
        emailRedirectTo: pageUrl(`/auth/confirm/?next=${encodeURIComponent(next)}`),
      },
    });
    setBusy(false);
    if (error) return setError(error.message);
    // Email confirmation off in Supabase → a session comes back straight away.
    if (data.session) {
      router.replace(next);
      router.refresh();
      return;
    }
    router.push(`/verify-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`);
  }

  return (
    <GuestOnly next={next}>
    <AuthCard
      title="Create your account"
      subtitle={<>Already have one? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-ink underline">Log in</Link></>}
    >
      {error && <Alert tone="error">{error}</Alert>}
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input label="Full name" name="name" autoComplete="name" required />
        <Input label="Email" name="email" type="email" autoComplete="email" required />
        <Input label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required hint="At least 8 characters" />
        <Input label="Confirm password" name="confirm" type="password" autoComplete="new-password" required />
        <label className="flex items-start gap-3 text-sm text-muted">
          <input type="checkbox" required className="mt-0.5 size-4 accent-ink" />
          <span>
            I agree to the <Link href="/terms" className="underline">Terms</Link> and{" "}
            <Link href="/privacy" className="underline">Privacy Policy</Link>.
          </span>
        </label>
        <Button type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</Button>
      </form>
    </AuthCard>
    </GuestOnly>
  );
}

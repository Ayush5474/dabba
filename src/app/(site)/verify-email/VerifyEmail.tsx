"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthCard, safeNext } from "@/components/AuthCard";
import { Alert, Button } from "@/components/ui";
import { getSupabase } from "@/lib/supabase/client";
import { pageUrl } from "@/lib/config";

export function VerifyEmail() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const next = safeNext(params.get("next"));
  const [cooldown, setCooldown] = useState(0);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function resend() {
    const supabase = getSupabase();
    if (!supabase || !email) return;
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: pageUrl(`/auth/confirm/?next=${encodeURIComponent(next)}`) },
    });
    setMsg(error ? { tone: "error", text: error.message } : { tone: "success", text: "Sent again. Check your inbox." });
    setCooldown(60);
  }

  return (
    <AuthCard
      title="Check your email"
      subtitle={
        <>
          We sent a verification link to {email ? <strong className="text-ink">{email}</strong> : "your email"}. Open it on this
          device to activate your account.
        </>
      }
    >
      {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}
      <ul className="list-disc pl-5 text-sm text-muted">
        <li>The link works for 24 hours.</li>
        <li>Not there? Check Spam or Promotions.</li>
      </ul>
      {email && (
        <Button variant="outline" onClick={resend} disabled={cooldown > 0}>
          {cooldown ? `Resend in ${cooldown}s` : "Resend link"}
        </Button>
      )}
      <Link href="/register" className="text-center text-sm text-muted underline">Wrong email? Sign up again</Link>
    </AuthCard>
  );
}

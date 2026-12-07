"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import type { EmailOtpType } from "@supabase/supabase-js";
import { AuthCard, safeNext } from "@/components/AuthCard";
import { getSupabase } from "@/lib/supabase/client";

/** Landing page for email links: sign-up verification and password reset. */
export function Confirm() {
  const router = useRouter();
  const params = useSearchParams();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const supabase = getSupabase();
    const next = safeNext(params.get("next"));
    const tokenHash = params.get("token_hash");
    const type = params.get("type") as EmailOtpType | null;
    const code = params.get("code");
    (async () => {
      let ok = false;
      if (supabase && tokenHash && type) ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
      else if (supabase && code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
      router.replace(ok ? next : "/auth-error/");
    })();
  }, [params, router]);

  return <AuthCard title="Verifying…" subtitle="One moment while we confirm your email." >{null}</AuthCard>;
}

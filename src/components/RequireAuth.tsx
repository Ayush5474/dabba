"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useUser } from "@/lib/useUser";
import { isAuthConfigured } from "@/lib/config";
import { Container } from "@/components/ui";

/** Client-side guard for signed-in pages (static hosting has no server to redirect). */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (isAuthConfigured && !loading && !user) router.replace(`/login/?next=${encodeURIComponent(path)}`);
  }, [loading, user, router, path]);

  if (!isAuthConfigured) {
    return <Container className="py-12"><p className="text-sm text-muted">Accounts aren&apos;t switched on yet (see SETUP.md).</p></Container>;
  }
  if (!user) return <Container className="py-12"><p className="text-sm text-muted">Loading…</p></Container>;
  return <>{children}</>;
}

/** Sends signed-in users away from login/register. */
export function GuestOnly({ next, children }: { next: string; children: ReactNode }) {
  const { user } = useUser();
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace(next);
  }, [user, router, next]);
  return <>{children}</>;
}

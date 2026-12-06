import type { ReactNode } from "react";
import { isAuthConfigured } from "@/lib/config";
import { Alert } from "@/components/ui";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-1 items-start justify-center px-6 py-16">
      <div className="w-full max-w-[400px]">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px] text-muted">{subtitle}</p>}
        <div className="mt-8 flex flex-col gap-4">
          {!isAuthConfigured && (
            <Alert>Accounts aren&apos;t switched on yet. Add the Supabase keys (see SETUP.md) to enable login.</Alert>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

/** Only allow same-site relative redirects. */
export function safeNext(next: string | null | undefined, fallback = "/designs") {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

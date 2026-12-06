import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AppBanner } from "@/components/AppBanner";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <AppBanner />
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}

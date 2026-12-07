import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteShell } from "@/components/SiteShell";
import { Confirm } from "./Confirm";

export const metadata: Metadata = { title: "Verifying — dabba" };

export default function ConfirmPage() {
  return (
    <SiteShell>
      <Suspense>
        <Confirm />
      </Suspense>
    </SiteShell>
  );
}

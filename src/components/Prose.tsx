import type { ReactNode } from "react";
import { Container } from "@/components/ui";

/** Simple page for text content (legal, FAQ, etc.). */
export function Prose({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <Container className="max-w-[760px] py-14">
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      {updated && <p className="mt-2 text-sm text-muted">Last updated {updated}</p>}
      <div className="prose-dabba mt-8 flex flex-col gap-4 text-[15px] leading-relaxed text-[#333] [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline">
        {children}
      </div>
    </Container>
  );
}

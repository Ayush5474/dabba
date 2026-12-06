import type { Metadata } from "next";
import { Suspense } from "react";
import { Editor } from "./Editor";

export const metadata: Metadata = { title: "Create a box — dabba" };

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-muted">Loading editor…</div>}>
      <Editor />
    </Suspense>
  );
}

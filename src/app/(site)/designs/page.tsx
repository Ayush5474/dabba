"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, ButtonLink, Container } from "@/components/ui";
import { getSupabase } from "@/lib/supabase/client";
import { DRAFT_KEY, cleanDesign } from "@/lib/design";
import { isAuthConfigured } from "@/lib/config";
import { useBrowserValue } from "@/lib/useBrowser";
import { savePdf } from "@/lib/savePdf";
import { getPaidPdf } from "@/lib/api";
import { RequireAuth } from "@/components/RequireAuth";

interface Row {
  id: string;
  name: string;
  paid: boolean;
  updated_at: string;
  params: unknown;
}

export default function DesignsPage() {
  return (
    <RequireAuth>
      <Designs />
    </RequireAuth>
  );
}

function Designs() {
  const [rows, setRows] = useState<Row[] | null>(isAuthConfigured ? null : []);
  const [error, setError] = useState<string | null>(null);
  const hasDraft = useBrowserValue(() => {
    try { return Boolean(localStorage.getItem(DRAFT_KEY)); } catch { return false; }
  }, false);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase
      .from("designs")
      .select("id, name, paid, updated_at, params")
      .order("updated_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        setRows((data as Row[]) ?? []);
      });
  }, []);

  async function downloadPdf(r: Row) {
    try {
      const p = cleanDesign(r.params);
      await savePdf(await getPaidPdf(r.id), `dabba-${p.width}x${p.depth}x${p.height}.pdf`);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this design? This can't be undone.")) return;
    const supabase = getSupabase();
    const { error } = await supabase!.from("designs").delete().eq("id", id);
    if (error) setError(error.message);
    else setRows((r) => r?.filter((x) => x.id !== id) ?? null);
  }

  return (
    <Container className="py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">My designs</h1>
        <ButtonLink href="/create" size="sm">New box</ButtonLink>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {hasDraft && (
        <div className="mb-6"><Alert>You have an unsaved box. <Link href="/create" className="underline">Continue it</Link></Alert></div>
      )}
      {rows === null ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl bg-surface p-10 text-center">
          <p className="font-medium">No designs yet</p>
          <p className="mt-1 text-sm text-muted">Create your first box. It takes about 5 minutes.</p>
          <ButtonLink href="/create" className="mt-5">Create a box</ButtonLink>
        </div>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {rows.map((r) => {
            const p = cleanDesign(r.params);
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/create?design=${r.id}`} className="font-medium hover:underline">{p.brand || r.name}</Link>
                  <p className="text-sm text-muted">
                    {r.name} · {new Date(r.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${r.paid ? "bg-[#e7f3ea] text-[#1f5a35]" : "bg-surface text-muted"}`}>
                  {r.paid ? "Paid" : "Draft"}
                </span>
                {r.paid ? (
                  <button type="button" onClick={() => downloadPdf(r)} className="text-sm font-medium underline">Download PDF</button>
                ) : (
                  <Link href={`/create?design=${r.id}`} className="text-sm font-medium underline">Open</Link>
                )}
                <button type="button" onClick={() => remove(r.id)} className="text-sm text-muted hover:text-[#8a1c0e]">Delete</button>
              </li>
            );
          })}
        </ul>
      )}
    </Container>
  );
}

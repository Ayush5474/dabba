"use client";

import { useMemo, useState } from "react";
import { Logo } from "@/components/Logo";
import { Dieline } from "@/components/Dieline";
import { SHEETS, bottleInserts, fits, piecesToPdf, smallestSheet, tuckEnd, type Piece } from "@/lib/dieline";

type Num = number | "";

function Field({ label, value, onChange }: { label: string; value: Num; onChange: (v: Num) => void }) {
  return (
    <label className="flex min-h-11 items-center justify-between border-b border-line text-sm">
      {label}
      <span className="flex items-center gap-1.5">
        <input
          inputMode="decimal"
          value={value}
          onChange={(e) => {
            const v = e.target.value.trim();
            onChange(v === "" ? "" : Number.isFinite(Number(v)) ? Number(v) : value);
          }}
          className="w-16 bg-transparent text-right text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ink"
        />
        <span className="text-xs text-muted">mm</span>
      </span>
    </label>
  );
}

export function Editor() {
  const [w, setW] = useState<Num>(55);
  const [d, setD] = useState<Num>(35);
  const [h, setH] = useState<Num>(115);
  const [tight, setTight] = useState(true);
  const [shoulder, setShoulder] = useState<Num>(85);
  const [cap, setCap] = useState<Num>(25);
  const [brand, setBrand] = useState("YOUR BRAND");
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  type Result = { error: string } | { box: ReturnType<typeof tuckEnd>; pieces: Piece[] };
  const result = useMemo((): Result => {
    if (!w || !d || !h) return { error: "Enter width, depth and height." };
    try {
      const product = { width: w, depth: d, height: h };
      const box = tuckEnd(product);
      const inserts: Piece[] = tight
        ? bottleInserts(product, box.inner, {
            shoulderHeight: shoulder || 0,
            capWidth: cap || undefined,
            capDepth: cap || undefined,
          })
        : [];
      return { box, pieces: [box.piece, ...inserts] };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [w, d, h, tight, shoulder, cap]);

  const pieces = "pieces" in result ? result.pieces : [];
  const autoSheet = smallestSheet(pieces);
  const sheet = SHEETS.find((s) => s.id === sheetId) ?? autoSheet;

  async function download(watermark: boolean) {
    if (!sheet || !pieces.length) return;
    setBusy(true);
    try {
      const bytes = await piecesToPdf(pieces, { sheet, watermark, title: brand || "dabba box" });
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `dabba-tuck-end-${w}x${d}x${h}${watermark ? "-test" : ""}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line px-6 py-3">
        <Logo />
        <span className="flex-1 text-sm">
          Tuck end box <span className="text-muted">· {w || "–"} × {d || "–"} × {h || "–"} mm</span>
        </span>
        <button
          type="button"
          disabled={!sheet || busy}
          onClick={() => download(true)}
          className="h-10 rounded-full border border-[#dcdcdc] px-4 text-sm font-medium disabled:opacity-40"
        >
          Test PDF
        </button>
        <button
          type="button"
          disabled
          title="Payments coming soon (Razorpay)"
          className="h-10 rounded-full bg-ink px-4 text-sm font-medium text-white disabled:opacity-40"
        >
          Download · ₹149
        </button>
      </header>

      <div className="flex flex-1 flex-wrap">
        <aside className="flex max-w-[300px] flex-[1_1_240px] flex-col gap-6 border-r border-line p-6">
          <div>
            <p className="mb-1 text-xs text-muted">Product size</p>
            <Field label="Width" value={w} onChange={setW} />
            <Field label="Depth" value={d} onChange={setD} />
            <Field label="Height" value={h} onChange={setH} />
            <label className="flex min-h-11 items-center justify-between text-sm">
              Hold product tight
              <input type="checkbox" checked={tight} onChange={(e) => setTight(e.target.checked)} className="size-[18px] accent-ink" />
            </label>
          </div>
          {tight && (
            <div>
              <p className="mb-1 text-xs text-muted">Bottle details (for the top collar)</p>
              <Field label="Shoulder height" value={shoulder} onChange={setShoulder} />
              <Field label="Cap size" value={cap} onChange={setCap} />
            </div>
          )}
          <div>
            <p className="mb-2 text-xs text-muted">Sheet</p>
            <div className="flex flex-wrap gap-1.5 text-[13px]">
              {SHEETS.map((s) => {
                const ok = pieces.length > 0 && pieces.every((p) => fits(p, s).ok);
                const active = sheet?.id === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!ok}
                    onClick={() => setSheetId(s.id)}
                    className={`rounded-full px-3 py-1.5 ${active ? "bg-ink text-white" : "border border-[#dcdcdc]"} disabled:border-line disabled:text-[#9a9a9a]`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
            {!autoSheet && pieces.length > 0 && <p className="mt-2 text-xs text-accent">Too big for these sheets.</p>}
          </div>
        </aside>

        <main className="flex min-w-0 flex-[999_1_560px] flex-col items-center justify-center gap-6 bg-surface p-8">
          {"error" in result ? (
            <p className="text-sm text-muted">{result.error}</p>
          ) : (
            <>
              <Dieline piece={result.box.piece} brand={brand} className="w-full max-w-[520px]" />
              <p className="text-[13px] text-muted">
                Box inside {result.box.inner.width} × {result.box.inner.depth} × {result.box.inner.height} mm · Solid = cut · Dashed = fold
              </p>
              {pieces.length > 1 && (
                <div className="flex flex-wrap justify-center gap-6">
                  {pieces.slice(1).map((p) => (
                    <figure key={p.name} className="flex flex-col items-center gap-2">
                      <Dieline piece={p} className="h-28 w-auto" />
                      <figcaption className="text-xs text-muted">{p.name}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </>
          )}
        </main>

        <aside className="flex max-w-[320px] flex-[1_1_260px] flex-col gap-5 border-l border-line p-6">
          <p className="text-sm font-semibold">Front</p>
          <button type="button" disabled className="h-11 rounded-full border border-dashed border-[#bdbdbd] text-sm font-medium text-muted">
            Upload logo · soon
          </button>
          <label className="flex flex-col gap-1.5 text-xs text-muted">
            Brand name
            <input
              value={brand}
              maxLength={24}
              onChange={(e) => setBrand(e.target.value.toUpperCase())}
              className="h-10 rounded-lg border border-[#dcdcdc] px-3 text-sm font-medium text-ink"
            />
          </label>
        </aside>
      </div>
    </div>
  );
}

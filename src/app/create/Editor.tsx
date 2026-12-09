"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { Dieline } from "@/components/Dieline";
import { Alert, Button } from "@/components/ui";
import { SHEETS, fits, piecesToPdf, smallestSheet } from "@/lib/dieline";
import { DRAFT_KEY, STYLES, buildPieces, cleanDesign, designForStyle, designTitle, styleInfo, type Built, type DesignParams, type StyleId } from "@/lib/design";
import { DESIGN_PRICE_PAISE, formatINR, isAuthConfigured, isPaymentConfigured } from "@/lib/config";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/lib/useUser";
import { payForDesign } from "@/lib/checkout";
import { savePdf } from "@/lib/savePdf";
import { getPaidPdf } from "@/lib/api";

type Status = { tone: "info" | "error" | "success"; text: string } | null;

function NumField({ label, value, onChange, disabled }: { label: string; value: number; onChange: (v: number) => void; disabled?: boolean }) {
  const [text, setText] = useState(String(value));
  const [prev, setPrev] = useState(value);
  if (prev !== value) {
    // Value changed from outside (e.g. a design loaded): show it.
    setPrev(value);
    if (Number(text) !== value) setText(String(value));
  }
  return (
    <label className="flex min-h-11 items-center justify-between border-b border-line text-sm">
      {label}
      <span className="flex items-center gap-1.5">
        <input
          inputMode="decimal"
          value={text}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value.trim() !== "" && Number.isFinite(n) && n > 0) onChange(n);
          }}
          className="w-16 rounded bg-transparent text-right text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:text-muted"
        />
        <span className="text-xs text-muted">mm</span>
      </span>
    </label>
  );
}

const download = savePdf;

async function fileToLogo(file: Blob) {
  const type = file.type === "image/png" ? "png" : "jpg";
  return { bytes: new Uint8Array(await file.arrayBuffer()), type } as const;
}

export function Editor() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useUser();
  const [design, setDesign] = useState<DesignParams>(() => {
    const s = params.get("style");
    return designForStyle(STYLES.some((x) => x.id === s) ? (s as StyleId) : "tuck-end");
  });
  const [designId, setDesignId] = useState<string | null>(params.get("design"));
  const [paid, setPaid] = useState(false);
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<Blob | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState<null | "test" | "save" | "pay">(null);
  const [status, setStatus] = useState<Status>(null);
  const loaded = useRef(false);

  // Load: saved design (?design=id) → browser draft → defaults
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    const id = params.get("design");
    const supabase = getSupabase();
    if (id && supabase) {
      supabase
        .from("designs")
        .select("params, paid, logo_path")
        .eq("id", id)
        .single()
        .then(async ({ data }) => {
          if (!data) return setStatus({ tone: "error", text: "Design not found." });
          setDesign(cleanDesign(data.params));
          setPaid(data.paid);
          setLogoPath(data.logo_path);
          if (data.logo_path) {
            const { data: file } = await supabase.storage.from("logos").download(data.logo_path);
            if (file) {
              setLogoFile(file);
              setLogoUrl(URL.createObjectURL(file));
            }
          }
        });
      return;
    }
    // Restore an unsaved browser draft (e.g. after logging in mid-way).
    Promise.resolve().then(() => {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (!raw) return;
        const draft = JSON.parse(raw);
        setDesign(cleanDesign(draft.design));
        if (draft.logo) {
          fetch(draft.logo).then((r) => r.blob()).then((b) => {
            setLogoFile(b);
            setLogoUrl(draft.logo);
          });
        }
        if (draft.intent === "pay") setStatus({ tone: "info", text: "Welcome back. Tap Download to finish." });
      } catch {}
    });
  }, [params]);

  const set = <K extends keyof DesignParams>(k: K, v: DesignParams[K]) => setDesign((d) => ({ ...d, [k]: v }));

  const result = useMemo((): (Built & { error: null }) | { error: string; main: null; inner: null; pieces: [] } => {
    try {
      return { ...buildPieces(design), error: null };
    } catch (e) {
      return { error: (e as Error).message, main: null, inner: null, pieces: [] };
    }
  }, [design]);
  const info = styleInfo(design.style);
  const isLabels = design.style === "labels";

  function changeStyle(id: StyleId) {
    if (id === design.style || paid) return;
    setDesign((d) => {
      const next = designForStyle(id, { brand: d.brand });
      // Keep the user's own second line; replace the example text.
      const edited = d.line2 !== designForStyle(d.style).line2;
      return { ...next, line2: edited ? d.line2 : next.line2 };
    });
  }

  const pieces = result.pieces;
  const auto = smallestSheet(pieces);
  const chosen = SHEETS.find((s) => s.id === design.sheetId);
  const sheet = chosen && pieces.every((p) => fits(p, chosen).ok) ? chosen : auto;
  const fileName = `dabba-${design.style}-${design.width}x${isLabels ? design.height : `${design.depth}x${design.height}`}`;

  async function saveDraftLocally(intent?: "save" | "pay") {
    let logo: string | undefined;
    if (logoFile && logoFile.size < 1_500_000) {
      logo = await new Promise<string>((res) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result));
        r.readAsDataURL(logoFile);
      });
    }
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ design, logo, intent }));
    } catch {}
  }

  async function testPdf() {
    if (!sheet) return;
    setBusy("test");
    try {
      const bytes = await piecesToPdf(pieces, {
        sheet,
        watermark: true,
        title: design.brand || "dabba box",
        artwork: { brand: design.brand, line2: design.line2, logo: logoFile ? await fileToLogo(logoFile) : undefined },
      });
      await download(bytes, `${fileName}-test.pdf`);
    } catch (e) {
      setStatus({ tone: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  /** Save to the account (creating or updating). Returns the design id. */
  async function save(): Promise<string | null> {
    const supabase = getSupabase();
    if (!supabase || !user) return null;
    let path = logoPath;
    let id = designId;
    const row = { name: designTitle(design), params: design };
    if (!id) {
      const { data, error } = await supabase.from("designs").insert({ ...row, user_id: user.id }).select("id").single();
      if (error) throw new Error(error.message);
      id = data.id as string;
      setDesignId(id);
      router.replace(`/create?design=${id}`, { scroll: false });
    }
    if (logoFile && !path) {
      path = `${user.id}/${id}-${Date.now()}.${logoFile.type === "image/png" ? "png" : "jpg"}`;
      const { error } = await supabase.storage.from("logos").upload(path, logoFile, { contentType: logoFile.type || "image/png" });
      if (error) throw new Error(`Logo upload failed: ${error.message}`);
      setLogoPath(path);
    }
    const { error } = await supabase.from("designs").update({ ...row, logo_path: logoFile ? path : null }).eq("id", id);
    if (error) throw new Error(error.message);
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
    return id;
  }

  async function onSave() {
    if (!user) {
      await saveDraftLocally("save");
      return router.push("/login?next=/create");
    }
    setBusy("save");
    try {
      await save();
      setStatus({ tone: "success", text: "Saved to My designs." });
    } catch (e) {
      setStatus({ tone: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  async function onBuy() {
    if (!user) {
      await saveDraftLocally("pay");
      return router.push("/login?next=/create");
    }
    setBusy("pay");
    setStatus(null);
    try {
      const id = await save();
      if (!id) throw new Error("Could not save design");
      if (!paid) {
        await payForDesign(id, designTitle(design));
        setPaid(true);
      }
      await download(await getPaidPdf(id), `${fileName}.pdf`);
      setStatus({ tone: "success", text: "Paid. Your print-ready PDF is downloading. It's also in My designs." });
    } catch (e) {
      const msg = (e as Error).message;
      setStatus({ tone: msg === "Payment cancelled" ? "info" : "error", text: msg });
    } finally {
      setBusy(null);
    }
  }

  function onLogo(file: File | undefined) {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) return setStatus({ tone: "error", text: "Use a PNG or JPG logo." });
    if (file.size > 2 * 1024 * 1024) return setStatus({ tone: "error", text: "Logo must be under 2 MB." });
    setLogoFile(file);
    setLogoUrl(URL.createObjectURL(file));
    setLogoPath(null);
  }

  const canBuy = isAuthConfigured && isPaymentConfigured && Boolean(sheet);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-4 py-3 sm:px-6">
        <Logo />
        <span className="min-w-0 flex-1 truncate text-sm">
          {designTitle(design)}
          {paid && <span className="ml-2 rounded-full bg-[#e7f3ea] px-2 py-0.5 text-xs font-medium text-[#1f5a35]">Paid</span>}
        </span>
        {user ? (
          <Link href="/designs" className="hidden text-sm text-muted sm:block">My designs</Link>
        ) : (
          isAuthConfigured && <Link href="/login?next=/create" className="hidden text-sm text-muted sm:block">Log in</Link>
        )}
        <Button size="sm" variant="outline" onClick={onSave} disabled={!isAuthConfigured || busy !== null}>
          {busy === "save" ? "Saving…" : "Save"}
        </Button>
        <Button size="sm" variant="outline" onClick={testPdf} disabled={!sheet || busy !== null}>
          {busy === "test" ? "Making…" : "Test PDF"}
        </Button>
        <Button size="sm" onClick={onBuy} disabled={!canBuy || busy !== null} title={canBuy ? undefined : "Payments not set up yet"}>
          {busy === "pay" ? "Working…" : paid ? "Download PDF" : `Download · ${formatINR(DESIGN_PRICE_PAISE)}`}
        </Button>
      </header>

      {status && (
        <div className="px-4 pt-3 sm:px-6">
          <Alert tone={status.tone}>{status.text}</Alert>
        </div>
      )}

      <div className="flex flex-1 flex-wrap">
        <aside className="flex w-full flex-col gap-6 border-line p-6 md:max-w-[300px] md:flex-[1_1_240px] md:border-r">
          <div>
            <p className="mb-2 text-xs text-muted">What are you making?</p>
            <div className="flex flex-col" role="radiogroup" aria-label="Style">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={design.style === s.id}
                  disabled={paid && design.style !== s.id}
                  onClick={() => changeStyle(s.id)}
                  className={`flex min-h-11 flex-col justify-center rounded-lg px-3 py-2 text-left ${design.style === s.id ? "bg-ink text-white" : "hover:bg-surface"} disabled:opacity-40`}
                >
                  <span className="text-sm font-medium">{s.name}</span>
                  <span className={`text-xs ${design.style === s.id ? "text-[#d6d6d6]" : "text-muted"}`}>{s.use}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs text-muted">{info.sizeLabel}</p>
            {isLabels && (
              <div className="mb-1 flex gap-1.5 text-[13px]">
                {(["circle", "rect"] as const).map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    disabled={paid}
                    onClick={() => set("labelShape", shape)}
                    className={`min-h-9 rounded-full px-3 ${design.labelShape === shape ? "bg-ink text-white" : "border border-[#dcdcdc]"}`}
                  >
                    {shape === "circle" ? "Round" : "Rectangle"}
                  </button>
                ))}
              </div>
            )}
            {info.dims.includes("width") && (
              <NumField label={isLabels && design.labelShape === "circle" ? "Diameter" : (info.dimNames?.width ?? "Width")} value={design.width} onChange={(v) => set("width", v)} disabled={paid} />
            )}
            {info.dims.includes("depth") && <NumField label={info.dimNames?.depth ?? "Depth"} value={design.depth} onChange={(v) => set("depth", v)} disabled={paid} />}
            {info.dims.includes("height") && !(isLabels && design.labelShape === "circle") && (
              <NumField label={info.dimNames?.height ?? "Height"} value={design.height} onChange={(v) => set("height", v)} disabled={paid} />
            )}
            {design.style === "lid-box" && <NumField label="Lid height" value={design.lidHeight} onChange={(v) => set("lidHeight", v)} disabled={paid} />}
            {paid && <p className="mt-2 text-xs text-muted">Paid designs keep their size. Create a new one for another size.</p>}
            {info.inserts && (
              <label className="flex min-h-11 items-center justify-between text-sm">
                Hold product tight
                <input type="checkbox" checked={design.tight} onChange={(e) => set("tight", e.target.checked)} className="size-[18px] accent-ink" />
              </label>
            )}
          </div>
          {info.inserts && design.tight && (
            <div>
              <p className="mb-1 text-xs text-muted">Bottle details (top collar)</p>
              <NumField label="Shoulder height" value={design.shoulder} onChange={(v) => set("shoulder", v)} />
              <NumField label="Cap size" value={design.cap} onChange={(v) => set("cap", v)} />
            </div>
          )}
          <div>
            <p className="mb-2 text-xs text-muted">Sheet</p>
            <div className="flex flex-wrap gap-1.5 text-[13px]">
              {SHEETS.map((s) => {
                const ok = pieces.length > 0 && pieces.every((p) => fits(p, s).ok);
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!ok}
                    onClick={() => set("sheetId", s.id)}
                    className={`min-h-9 rounded-full px-3 ${sheet?.id === s.id ? "bg-ink text-white" : "border border-[#dcdcdc]"} disabled:border-line disabled:text-[#9a9a9a]`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
            {!auto && pieces.length > 0 && <p className="mt-2 text-xs text-[#8a1c0e]">Too big for these sheets. Try a smaller size.</p>}
          </div>
        </aside>

        <section aria-label="Preview" className="order-first flex min-w-0 flex-[999_1_480px] md:order-none flex-col items-center justify-center gap-6 bg-surface p-6 sm:p-8">
          {result.error !== null || !result.main ? (
            <p className="text-sm text-muted">{result.error}</p>
          ) : (
            <>
              <Dieline piece={result.main} art={{ brand: design.brand, line2: design.line2, logoUrl }} className="max-h-[60vh] w-full max-w-[520px]" />
              <p className="text-center text-[13px] text-muted">
                {result.inner
                  ? `Inside ${result.inner.width} × ${result.inner.depth} × ${result.inner.height} mm · Solid = cut · Dashed = fold`
                  : `${result.main.name} per sheet · Cut along the lines`}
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
        </section>

        <aside className="flex w-full flex-col gap-5 border-line p-6 md:max-w-[320px] md:flex-[1_1_260px] md:border-l">
          <p className="text-sm font-semibold">{isLabels ? "Label design" : design.style === "lid-box" ? "Lid top" : "Front panel"}</p>
          <label className="flex h-11 cursor-pointer items-center justify-center rounded-full border border-dashed border-[#bdbdbd] text-sm font-medium focus-within:ring-2 focus-within:ring-ink">
            {logoUrl ? "Change logo" : "Upload logo"}
            <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} />
          </label>
          {logoUrl && (
            <button type="button" onClick={() => { setLogoFile(null); setLogoUrl(null); setLogoPath(null); }} className="-mt-3 text-left text-xs text-muted underline">
              Remove logo
            </button>
          )}
          <label className="flex flex-col gap-1.5 text-xs text-muted">
            Brand name
            <input value={design.brand} maxLength={24} onChange={(e) => set("brand", e.target.value.toUpperCase())} className="h-10 rounded-lg border border-[#dcdcdc] px-3 text-sm font-medium text-ink" />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-muted">
            Second line
            <input value={design.line2} maxLength={40} onChange={(e) => set("line2", e.target.value)} className="h-10 rounded-lg border border-[#dcdcdc] px-3 text-sm font-medium text-ink" />
          </label>
          <div className="mt-auto rounded-xl bg-surface p-4 text-xs leading-relaxed text-muted">
            <strong className="text-ink">Free test PDF</strong> has a watermark. Print on plain paper and fold to check the fit.
            <br />
            <strong className="text-ink">Print-ready PDF ({formatINR(DESIGN_PRICE_PAISE)})</strong> is clean, with inserts and a GST invoice.
          </div>
        </aside>
      </div>
    </div>
  );
}

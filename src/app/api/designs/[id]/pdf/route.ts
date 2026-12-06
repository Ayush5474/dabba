import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth-server";
import { buildPieces, cleanDesign } from "@/lib/design";
import { SHEETS, fits, piecesToPdf, smallestSheet, type Artwork } from "@/lib/dieline";

/** Clean, print-ready PDF. Only for the owner of a paid design. */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/designs/[id]/pdf">) {
  const { id } = await ctx.params;
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { data: design } = await auth.supabase
    .from("designs")
    .select("id, name, params, logo_path, paid")
    .eq("id", id)
    .single();
  if (!design) return Response.json({ error: "Design not found" }, { status: 404 });
  if (!design.paid) return Response.json({ error: "Payment required" }, { status: 402 });

  const params = cleanDesign(design.params);
  const { pieces } = buildPieces(params);
  const chosen = SHEETS.find((s) => s.id === params.sheetId);
  const sheet = chosen && pieces.every((p) => fits(p, chosen).ok) ? chosen : smallestSheet(pieces);
  if (!sheet) return Response.json({ error: "Box is too big for the supported sheets" }, { status: 422 });

  const artwork: Artwork = { brand: params.brand, line2: params.line2 };
  if (design.logo_path) {
    const { data: file } = await auth.supabase.storage.from("logos").download(design.logo_path);
    if (file) {
      artwork.logo = {
        bytes: new Uint8Array(await file.arrayBuffer()),
        type: file.type === "image/png" || design.logo_path.endsWith(".png") ? "png" : "jpg",
      };
    }
  }

  try {
    const bytes = await piecesToPdf(pieces, { sheet, artwork, title: params.brand || design.name });
    const filename = `dabba-${params.width}x${params.depth}x${params.height}.pdf`;
    return new Response(bytes as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 422 });
  }
}

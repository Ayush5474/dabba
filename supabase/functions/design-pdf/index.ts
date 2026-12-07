// POST { designId } → clean, print-ready PDF. Only for the owner of a paid design.
import { cors, fail, handle } from "../_shared/http.ts";
// @ts-ignore generated JS bundle of src/lib (npm run build:functions)
import { SHEETS, buildPieces, cleanDesign, fits, piecesToPdf, smallestSheet } from "../_shared/engine.js";

Deno.serve(handle(async ({ body, db }) => {
  const designId = String(body.designId ?? "");
  const { data: design } = await db
    .from("designs")
    .select("id, name, params, logo_path, paid")
    .eq("id", designId)
    .single();
  if (!design) return fail("Design not found", 404);
  if (!design.paid) return fail("Payment required", 402);

  const params = cleanDesign(design.params);
  const { pieces } = buildPieces(params);
  // deno-lint-ignore no-explicit-any
  const chosen = SHEETS.find((s: any) => s.id === params.sheetId);
  // deno-lint-ignore no-explicit-any
  const sheet = chosen && pieces.every((p: any) => fits(p, chosen).ok) ? chosen : smallestSheet(pieces);
  if (!sheet) return fail("Box is too big for the supported sheets", 422);

  // deno-lint-ignore no-explicit-any
  const artwork: any = { brand: params.brand, line2: params.line2 };
  if (design.logo_path) {
    const { data: file } = await db.storage.from("logos").download(design.logo_path);
    if (file) {
      artwork.logo = {
        bytes: new Uint8Array(await file.arrayBuffer()),
        type: design.logo_path.endsWith(".png") ? "png" : "jpg",
      };
    }
  }

  const bytes: Uint8Array = await piecesToPdf(pieces, { sheet, artwork, title: params.brand || design.name });
  return new Response(bytes as BodyInit, {
    headers: {
      ...cors,
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="dabba-${params.width}x${params.depth}x${params.height}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}));

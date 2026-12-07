// Bundled into supabase/functions/_shared/engine.js (npm run build:functions)
// so the Edge Functions build PDFs with exactly the same code as the website.
export { buildPieces, cleanDesign, designTitle } from "./design";
export { SHEETS, fits, smallestSheet, piecesToPdf } from "./dieline";
export type { Artwork } from "./dieline";

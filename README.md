# dabba

**Your box, ready to print.** Enter a product size, add your logo, download a print-ready box PDF with every cut and fold worked out — then print it at any local shop.

India-first packaging design tool for small brands, designers and print shops. Prices in INR, UPI payments.

## What works today
- **Box engine** (`src/lib/dieline`) — reverse tuck-end box from any product size, plus bottle inserts (base platform + top collar) so glass bottles don't move.
- **Sheet fit check** — A4, A3, 12×18", 13×19" with an 8 mm printer margin.
- **True-scale vector PDF** — cut lines solid, fold lines dashed, 100 mm scale bar, optional "TEST PRINT" watermark.
- **Website** — landing page (`/`) and box editor (`/create`) with live preview and free test-PDF download.

## Run it
```bash
npm install
npm run dev      # http://localhost:3000
npm test         # box-engine unit tests
npm run build
```

## Project structure
```
src/
  app/
    page.tsx            landing page
    create/Editor.tsx   box editor (client)
  components/           Logo, Dieline preview
  lib/dieline/          box engine — no UI code
    tuckEnd.ts          reverse tuck-end geometry
    inserts.ts          base platform + top collar
    sheets.ts           sheet sizes + fit check
    pdf.ts              print-ready PDF (pdf-lib)
    svg.ts              SVG export
docs/                   product notes
```

## Stack
Next.js + React + TypeScript + Tailwind · pdf-lib · Vitest.
Planned: Supabase (login, saved designs), Razorpay (UPI payments), mobile app (React Native / PWA).

## Roadmap
- [x] Tuck-end box + inserts engine, PDF export
- [x] Landing page + editor with test PDF
- [ ] Logo upload and placement on each side
- [ ] More box styles: mailer, two-piece lid, sleeve, straight tuck
- [ ] Login (phone OTP / Google) and "My designs"
- [ ] Razorpay payment → clean PDF + GST invoice
- [ ] 3D fold preview
- [ ] Mobile app
- [ ] "Send to a printer near me"

## Print tips
Print at **100% / Actual size** (never "fit to page") and check the 100 mm bar. Box: 350 GSM board. Inserts: 400 GSM. Always test-fold on plain paper first.

# dabba

**Your box, ready to print.** Enter a product size, add your logo, get a print-ready box PDF with every cut and fold worked out, and print it at any local shop.

India-first packaging design for small brands, designers and print shops. Prices in INR, UPI payments. Website + Android + iPhone app.

**➡️ To go live, follow [SETUP.md](SETUP.md).** Hosted like Cashlytix: website on GitHub Pages, Android APK on GitHub Releases.

- Website / web app: https://ayush5474.github.io/dabba/
- Android APK: https://github.com/Ayush5474/dabba/releases

## User flow
1. **Try**: `/create` → pick a style (tuck end, straight tuck, sleeve, lid box, labels) → enter size, logo, brand → live preview → free watermarked **Test PDF**. No login.
2. **Buy**: **Download · ₹149** → log in / register → **email verification** → Razorpay (UPI, cards, netbanking) → clean print-ready PDF.
3. **Come back**: **My designs** (re-download paid PDFs, edit drafts) · **Account** (profile, purchases, password, log out, delete account).
4. **App**: `/app` explains the app's benefits, links to Google Play / App Store, or installs from the browser today. Prefer the website? Everything works there too.

## Pages
| Area | Routes |
|---|---|
| Marketing | `/`, `/pricing`, `/app`, `/faq`, `/printers`, `/contact` |
| Tool | `/create` |
| Auth | `/register`, `/login`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/confirm`, `/auth-error` |
| Signed in | `/designs`, `/account` |
| Legal (Razorpay & store requirements) | `/terms`, `/privacy`, `/refund-policy`, `/delivery-policy` |
| Edge Functions (`supabase/functions`) | `create-order`, `verify-payment`, `razorpay-webhook`, `design-pdf`, `delete-account` |

## How it's built
- **Next.js 16** static export (`out/`) for GitHub Pages + **Tailwind**
- **Box engine** `src/lib/dieline`: pure TypeScript geometry → SVG preview + true-scale vector PDF (pdf-lib)
- **Supabase**: auth with email verification, Postgres with row-level security, private logo storage (`supabase/migrations`)
- **Razorpay** via Supabase Edge Functions: orders, signature verification, webhook; paid PDFs are generated server-side only for the owner of a paid design (engine bundled with `npm run build:functions`)
- **GitHub Actions**: Pages deploy, Supabase functions deploy, Android APK → Releases, CI
- **Capacitor** (`android/`, `ios/`): native app shell for both stores, with native share sheet for PDFs
- **PWA** manifest so phones can install it from the browser

Without keys the site runs in "setup mode": the tool and test PDFs work, while login and payment show a setup notice.

## Develop
```bash
npm install
cp .env.example .env.local   # fill in keys (optional for the tool)
npm run dev                  # http://localhost:3000
npm test                     # box-engine tests
npm run lint && npm run build
```

## Roadmap
- [x] Tuck-end box + bottle inserts, sheet fit, PDF
- [x] Accounts, email verification, saved designs, logo upload
- [x] Razorpay payment → clean PDF
- [x] Android & iOS app shell, PWA
- [x] Straight tuck, sleeve, two-piece lid box, label & sticker sheets
- [ ] Mailer box (after real-paper testing)
- [ ] 3D fold preview
- [ ] Push notifications, offline designs in the app
- [ ] Unlimited plan (subscriptions), GST invoices
- [ ] "Send to a printer near me"

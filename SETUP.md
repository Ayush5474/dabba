# Setup & launch guide

Takes about 30–45 minutes the first time. Everything below is free to start except the app-store accounts.

## 1. Supabase — accounts, email verification, database (10 min)

1. Create a free project at **supabase.com** (region: Mumbai `ap-south-1`).
2. **SQL Editor → New query** → paste all of `supabase/migrations/0001_init.sql` → **Run**.
   This creates `profiles`, `designs`, `payments`, the private `logos` bucket and all security rules.
3. **Authentication → Sign In / Providers → Email**: keep **Confirm email** ON.
4. **Authentication → URL Configuration**
   - Site URL: `https://your-domain.in` (your Vercel URL at first)
   - Redirect URLs: add `https://your-domain.in/**` and `http://localhost:3000/**`
5. **Authentication → Emails → Templates**: in **Confirm signup** and **Reset password**, change the link to:
   ```
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}
   ```
   (For Reset password use `type=recovery&next=/reset-password`.)
6. **Emails → SMTP**: Supabase's built-in email is for testing only (a few emails per hour).
   Before launch, connect a sender like Resend, Brevo or Amazon SES so verification emails arrive reliably.
7. **Project Settings → API Keys**: copy the publishable key and the secret key into your env vars.

## 2. Razorpay — payments (15 min + KYC)

1. Sign up at **razorpay.com** and complete KYC (PAN, bank account, business details).
   Razorpay checks that your site has Terms, Privacy, Refund, Delivery and Contact pages: they're already built (fill in the `[BUSINESS NAME]` placeholders first).
2. Start in **Test mode** → Settings → API Keys → generate → copy Key ID and Secret.
3. **Webhooks** → Add: URL `https://your-domain.in/api/payments/webhook`, events `payment.captured` and `order.paid`, set a secret → copy it.
4. After testing, switch to **Live mode** and replace the keys.

Test card in test mode: any card from Razorpay's test-card docs; test UPI ID `success@razorpay`.

## 3. Deploy the website — Vercel (5 min)

1. **vercel.com** → sign in with GitHub → **Add New → Project** → import `Ayush5474/dabba`.
2. Add every variable from `.env.example` (Settings → Environment Variables).
3. **Deploy**. Your live link: `https://dabba-<something>.vercel.app`.
4. Optional: Settings → Domains → add your own domain, then update `NEXT_PUBLIC_SITE_URL` and the Supabase Site URL.

Vercel's free Hobby plan is for non-commercial use: switch to Pro ($20/month) when you start taking real payments.

## 4. Test the whole flow

1. Home → **Create a box** → change size → **Test PDF** (free, watermarked).
2. **Download · ₹149** → asked to log in → **Create account** → verify email from inbox.
3. Back on the editor → **Download** → Razorpay (test mode) → pay → clean PDF downloads.
4. **My designs** shows it as Paid → download again.
5. **Account** → change name, log out, forgot password, delete account.

## 5. Mobile apps — Google Play & App Store

The app (`android/`, `ios/`) is a native shell around the live website with native extras: PDFs open in the phone's share sheet (WhatsApp the print shop, save to Files, print), no "get the app" banner, and an offline screen.

**Before building**: set `CAP_SERVER_URL` to your live site, then run:
```bash
npm install
npx @capacitor/assets generate --iconBackgroundColor '#ffffff'   # app icons + splash from /assets
CAP_SERVER_URL=https://your-domain.in npx cap sync
```

### Android → Google Play
1. Install **Android Studio**, then `npx cap open android`.
2. Build → Generate Signed App Bundle (.aab). Keep the keystore file safe: you need it for every update.
3. **play.google.com/console**: create a developer account ($25 one-time, identity check).
4. Create app → fill store listing, privacy policy URL (`/privacy`), data-safety form, content rating.
5. New personal accounts must run a **closed test with at least 12 testers for 14 days** before going public.
6. Upload the .aab → submit for review.

### iPhone → App Store
1. Needs a **Mac with Xcode** and an **Apple Developer account** ($99/year).
2. `npx cap open ios` → set Team and bundle ID `in.dabba.app` → Product → Archive → upload.
3. **App Store Connect**: listing, screenshots, privacy details, account-deletion info (built in: Account → Delete).
4. Apple can reject apps that look like "just a website". The share-sheet PDF export helps; adding push notifications or offline saved designs before submitting makes approval more likely.

When each app is live, add its link to `NEXT_PUBLIC_PLAY_STORE_URL` / `NEXT_PUBLIC_APP_STORE_URL` and redeploy: the badges on `/app` turn into real download buttons.

### Install on a phone today (no store needed)
Open the live site on the phone → Android Chrome menu → **Install app**, or iPhone Safari → Share → **Add to Home Screen**.

## 6. Before you launch
- Fill `[BUSINESS NAME]`, `[ADDRESS]`, `[DATE]` etc. in `src/app/(site)/{terms,privacy,contact,refund-policy,delivery-policy}` and have a lawyer review them.
- Custom SMTP for emails (step 1.6).
- GST registration if required, and invoices (Razorpay can email them, or add an invoicing tool).
- Razorpay Live keys + Vercel Pro.

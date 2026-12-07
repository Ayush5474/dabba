# Setup & launch guide (GitHub hosting, same as Cashlytix)

| Part | Where it runs | Cost |
|---|---|---|
| Website + web app | **GitHub Pages**, auto-deployed on every push to `main` | Free (public repo) |
| Android app (test APK) | **GitHub Actions** builds it, publishes it as a **GitHub Release** | Free |
| Login, email verification, database, logos | **Supabase** | Free tier |
| Payments + paid PDF | **Supabase Edge Functions**, auto-deployed by GitHub Actions | Free tier |

Your links once it's set up:
- Website / web app: **https://ayush5474.github.io/dabba/**
- Android APK: **https://github.com/Ayush5474/dabba/releases**

---

## Step 1: Make the repo public & turn on Pages (2 min)
GitHub Pages is free only for public repos (private needs GitHub Pro, $4/month). No passwords or secret keys are in the code; they live in GitHub Secrets and Supabase.

1. Repo → **Settings → General → Danger Zone → Change visibility → Public**.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Step 2: Supabase (10 min)
1. **supabase.com** → New project (region Mumbai).
2. **SQL Editor** → paste all of `supabase/migrations/0001_init.sql` → **Run**.
3. **Authentication → URL Configuration**
   - Site URL: `https://ayush5474.github.io/dabba/`
   - Redirect URLs: `https://ayush5474.github.io/dabba/**` and `http://localhost:3000/**`
4. **Authentication → Emails → Templates**
   - *Confirm signup* link → `{{ .SiteURL }}auth/confirm/?token_hash={{ .TokenHash }}&type=email&next=/designs/`
   - *Reset password* link → `{{ .SiteURL }}auth/confirm/?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password/`
5. Keep **Confirm email** ON (Authentication → Sign In / Providers → Email).
6. Before launch: **Emails → SMTP** → connect Resend / Brevo (built-in email only sends a few per hour).
7. Note these (Project Settings): **Project URL**, **publishable key**, **project ref** (the `xxxx` in `xxxx.supabase.co`).
8. **Account → Access Tokens** → generate one (lets GitHub deploy the functions).

## Step 3: Razorpay (15 min + KYC)
1. **razorpay.com** → sign up → KYC. Fill the `[BUSINESS NAME]`, `[ADDRESS]` placeholders in the legal pages first (Razorpay checks them).
2. Test mode → **API Keys** → copy Key ID + Secret.
3. **Webhooks** → URL `https://<project-ref>.supabase.co/functions/v1/razorpay-webhook`, events `payment.captured` + `order.paid`, set a secret.

## Step 4: Add keys to GitHub (5 min)
Repo → **Settings → Secrets and variables → Actions**

**Variables** tab (public values):
| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable key |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | `rzp_test_…` |
| `SUPABASE_PROJECT_REF` | project ref |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | your support email |

**Secrets** tab (private):
| Name | Value |
|---|---|
| `SUPABASE_ACCESS_TOKEN` | from step 2.8 |
| `RAZORPAY_KEY_SECRET` | Razorpay secret |
| `RAZORPAY_WEBHOOK_SECRET` | webhook secret |

## Step 5: Deploy (1 click)
Repo → **Actions**:
1. **Deploy Supabase functions** → Run workflow.
2. **Deploy website to GitHub Pages** → Run workflow → open **https://ayush5474.github.io/dabba/** when it's green.

After this, every push to `main` redeploys both automatically.

## Step 6: Android app (like Cashlytix)
- **Actions → Android APK → Run workflow**: the APK is attached to the run (Artifacts).
- Or push to the `release` branch: the APK is published on the **Releases** page, so anyone can download it to their phone.
The app opens the live website with native extras (share PDFs to WhatsApp/printer, offline screen, no "get the app" banner).

## Step 7: Test the full flow
1. Website → **Create a box** → **Test PDF** (free).
2. **Download · ₹149** → register → verify email → pay with test UPI `success@razorpay` → clean PDF.
3. **My designs** shows Paid → download again. **Account** → name, purchases, log out, delete account.

---

## Later: app stores
**Google Play** ($25 one-time): Android Studio → `npx cap open android` → signed `.aab` → Play Console. New personal accounts need a 12-tester, 14-day closed test first.
**App Store** ($99/year, needs a Mac): `npx cap open ios` → Archive → App Store Connect. Apple may reject apps that only show a website; push notifications or offline designs help.
When live, add `NEXT_PUBLIC_PLAY_STORE_URL` / `NEXT_PUBLIC_APP_STORE_URL` as GitHub variables → the badges on `/app` become download buttons.

## Good to know
- **GitHub Pages is meant for projects, not online shops.** Its terms say it shouldn't be used mainly for commercial transactions. It's fine for building, testing and early users. When real sales start, move the same build to **Cloudflare Pages** (free, allows commercial use) or Vercel: just point it at this repo.
- Custom domain: Settings → Pages → Custom domain. The base path switches to `/` automatically.
- Legal pages are templates: fill the placeholders and have a lawyer review them.

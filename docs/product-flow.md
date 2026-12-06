# Product flow (MVP)

## Customer journey
1. Home → **Create a box**
2. Choose box style (MVP: tuck end)
3. Enter product size (W × D × H, mm) · optional "Hold product tight" → inserts
4. App calculates the flat layout and picks the smallest sheet that fits
5. Add design: logo, brand name, text on each side
6. Download
   - Free: PDF with watermark (test on plain paper)
   - Paid (₹149): clean print-ready PDF + GST invoice
7. Saved in "My designs"

Login is only needed to download the paid file (phone OTP or Google).

## Payment (Razorpay)
1. User taps **Download · ₹149**
2. Razorpay checkout → UPI / card / netbanking
3. Server verifies the payment signature (webhook)
4. Design marked paid → clean PDF unlocks, invoice emailed
5. Money settles to the bank in ~T+2 days

Pricing to test: ₹149 per design · ₹399/month unlimited · print-shop plan later.

## Before taking payments
Bank account + PAN, Terms / Privacy / Refund / Contact pages, GST registration when required.

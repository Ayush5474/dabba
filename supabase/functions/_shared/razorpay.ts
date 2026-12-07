// Razorpay REST + signature checks (Web Crypto).
const enc = new TextEncoder();

async function hmacHex(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const keyId = () => Deno.env.get("RAZORPAY_KEY_ID") ?? "";
const keySecret = () => Deno.env.get("RAZORPAY_KEY_SECRET") ?? "";

export async function createOrder(amount: number, receipt: string, notes: Record<string, string>) {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${keyId()}:${keySecret()}`)}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount, currency: "INR", receipt: receipt.slice(0, 40), notes }),
  });
  if (!res.ok) throw new Error(`Razorpay order failed (${res.status}): ${await res.text()}`);
  return (await res.json()) as { id: string; amount: number; currency: string };
}

/** Checkout success: HMAC_SHA256(order_id|payment_id, key_secret). */
export async function verifyPayment(orderId: string, paymentId: string, signature: string) {
  return safeEqual(await hmacHex(keySecret(), `${orderId}|${paymentId}`), signature);
}

/** Webhook: HMAC_SHA256(raw body, webhook secret). */
export async function verifyWebhook(rawBody: string, signature: string) {
  const secret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
  return Boolean(secret) && safeEqual(await hmacHex(secret!, rawBody), signature);
}

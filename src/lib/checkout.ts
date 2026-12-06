"use client";

import { RAZORPAY_KEY_ID } from "@/lib/config";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load payment window. Check your connection."));
    document.body.appendChild(s);
  });
}

/** Opens Razorpay checkout for a design; resolves once the server has verified the payment. */
export async function payForDesign(designId: string, description: string): Promise<void> {
  const res = await fetch("/api/payments/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ designId }),
  });
  const order = await res.json();
  if (res.status === 409) return; // already paid
  if (!res.ok) throw new Error(order.error ?? "Could not start payment");

  await loadScript();
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: RAZORPAY_KEY_ID,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: "dabba",
      description,
      prefill: { email: order.email, name: order.name },
      theme: { color: "#111111" },
      modal: { ondismiss: () => reject(new Error("Payment cancelled")) },
      handler: async (r: RazorpayResponse) => {
        const v = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(r),
        });
        if (v.ok) resolve();
        else reject(new Error((await v.json()).error ?? "Payment could not be verified"));
      },
    });
    rzp.on("payment.failed", () => reject(new Error("Payment failed. No money was taken, or it will be refunded automatically.")));
    rzp.open();
  });
}

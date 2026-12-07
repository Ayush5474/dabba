"use client";

import { RAZORPAY_KEY_ID } from "@/lib/config";
import { callFunction } from "@/lib/api";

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
  const order = await callFunction<{
    alreadyPaid?: boolean;
    orderId: string;
    amount: number;
    currency: string;
    email: string;
    name: string;
  }>("create-order", { designId });
  if (order.alreadyPaid) return;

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
        try {
          await callFunction("verify-payment", r);
          resolve();
        } catch (e) {
          reject(e);
        }
      },
    });
    rzp.on("payment.failed", () => reject(new Error("Payment failed. No money was taken, or it will be refunded automatically.")));
    rzp.open();
  });
}

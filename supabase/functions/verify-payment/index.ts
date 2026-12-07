// POST Razorpay checkout result → unlocks the design if the signature is valid.
import { fail, handle, json, markOrderPaid } from "../_shared/http.ts";
import { verifyPayment } from "../_shared/razorpay.ts";

Deno.serve(handle(async ({ body, db }) => {
  const orderId = String(body.razorpay_order_id ?? "");
  const paymentId = String(body.razorpay_payment_id ?? "");
  const signature = String(body.razorpay_signature ?? "");
  if (!orderId || !paymentId || !signature) return fail("Missing payment details");
  if (!(await verifyPayment(orderId, paymentId, signature))) return fail("Payment could not be verified");

  // The order must belong to the caller (row-level security).
  const { data: own } = await db.from("payments").select("id").eq("razorpay_order_id", orderId).single();
  if (!own) return fail("Order not found", 404);

  const designId = await markOrderPaid(orderId, paymentId);
  return json({ ok: true, designId });
}));

import { requireUser } from "@/lib/auth-server";
import { markOrderPaid } from "@/lib/payments";
import { verifyPaymentSignature } from "@/lib/razorpay";

/** POST Razorpay checkout result → unlocks the design if the signature is valid. */
export async function POST(request: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => ({}))) as {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body;
  if (!orderId || !paymentId || !signature) return Response.json({ error: "Missing payment details" }, { status: 400 });
  if (!verifyPaymentSignature(orderId, paymentId, signature)) {
    return Response.json({ error: "Payment could not be verified" }, { status: 400 });
  }

  // The order must belong to this user.
  const { data: own } = await auth.supabase.from("payments").select("id").eq("razorpay_order_id", orderId).single();
  if (!own) return Response.json({ error: "Order not found" }, { status: 404 });

  const designId = await markOrderPaid(orderId, paymentId);
  return Response.json({ ok: true, designId });
}

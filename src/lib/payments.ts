import "server-only";
import { getAdminSupabase } from "@/lib/supabase/server";

/**
 * Mark an order paid and unlock its design. Idempotent: safe to call from both
 * the checkout callback and the webhook.
 */
export async function markOrderPaid(orderId: string, paymentId: string) {
  const admin = getAdminSupabase();
  const { data: payment, error } = await admin
    .from("payments")
    .select("id, design_id, status")
    .eq("razorpay_order_id", orderId)
    .single();
  if (error || !payment) throw new Error("Unknown order");
  if (payment.status !== "paid") {
    await admin.from("payments").update({ status: "paid", razorpay_payment_id: paymentId }).eq("id", payment.id);
    await admin.from("designs").update({ paid: true, paid_at: new Date().toISOString() }).eq("id", payment.design_id);
  }
  return payment.design_id as string;
}

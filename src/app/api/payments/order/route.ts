import { requireUser } from "@/lib/auth-server";
import { DESIGN_PRICE_PAISE, isPaymentConfigured } from "@/lib/config";
import { createOrder } from "@/lib/razorpay";
import { getAdminSupabase } from "@/lib/supabase/server";

/** POST { designId } → Razorpay order for that design. */
export async function POST(request: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  if (!isPaymentConfigured) return Response.json({ error: "Payments are not set up yet" }, { status: 503 });

  const { designId } = (await request.json().catch(() => ({}))) as { designId?: string };
  if (!designId) return Response.json({ error: "designId is required" }, { status: 400 });

  // Row-level security: only finds the user's own design.
  const { data: design } = await auth.supabase.from("designs").select("id, paid").eq("id", designId).single();
  if (!design) return Response.json({ error: "Design not found" }, { status: 404 });
  if (design.paid) return Response.json({ error: "Already paid" }, { status: 409 });

  try {
    const order = await createOrder(DESIGN_PRICE_PAISE, `design_${design.id}`, {
      design_id: design.id,
      user_id: auth.user.id,
    });
    const { error } = await getAdminSupabase().from("payments").insert({
      user_id: auth.user.id,
      design_id: design.id,
      razorpay_order_id: order.id,
      amount: order.amount,
    });
    if (error) throw error;
    return Response.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      email: auth.user.email,
      name: auth.user.user_metadata?.full_name ?? "",
    });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Could not start payment. Try again." }, { status: 502 });
  }
}

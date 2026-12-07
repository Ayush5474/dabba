// POST { designId } → Razorpay order for that design (₹149).
import { adminClient, fail, handle, json } from "../_shared/http.ts";
import { createOrder } from "../_shared/razorpay.ts";

const PRICE_PAISE = 14900;

Deno.serve(handle(async ({ body, user, db }) => {
  const designId = String(body.designId ?? "");
  if (!designId) return fail("designId is required");

  // Row-level security: only finds the caller's own design.
  const { data: design } = await db.from("designs").select("id, paid").eq("id", designId).single();
  if (!design) return fail("Design not found", 404);
  if (design.paid) return json({ alreadyPaid: true });

  const order = await createOrder(PRICE_PAISE, `design_${design.id}`, { design_id: design.id, user_id: user.id });
  const { error } = await adminClient().from("payments").insert({
    user_id: user.id,
    design_id: design.id,
    razorpay_order_id: order.id,
    amount: order.amount,
  });
  if (error) throw error;

  return json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    email: user.email,
    name: user.user_metadata?.full_name ?? "",
  });
}));

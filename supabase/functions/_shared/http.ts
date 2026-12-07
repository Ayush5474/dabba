// Shared helpers for dabba Edge Functions.
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

export const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

export const fail = (error: string, status = 400) => json({ error }, status);

const URL_ = Deno.env.get("SUPABASE_URL")!;

/** Client acting as the caller (row-level security applies). */
export function userClient(req: Request): SupabaseClient {
  return createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false },
  });
}

/** Admin client (bypasses row-level security). Only for trusted writes. */
export function adminClient(): SupabaseClient {
  return createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
}

/** Wraps a handler: CORS preflight, signed-in user, JSON body, error handling. */
export function handle(
  fn: (ctx: { req: Request; body: Record<string, unknown>; user: User; db: SupabaseClient }) => Promise<Response>,
) {
  return async (req: Request) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    try {
      const db = userClient(req);
      const { data } = await db.auth.getUser();
      if (!data.user) return fail("Please log in", 401);
      const body = await req.json().catch(() => ({}));
      return await fn({ req, body, user: data.user, db });
    } catch (e) {
      console.error(e);
      return fail("Something went wrong. Try again.", 500);
    }
  };
}

/** Mark an order paid and unlock its design. Idempotent (checkout callback + webhook). */
export async function markOrderPaid(orderId: string, paymentId: string) {
  const admin = adminClient();
  const { data: payment } = await admin
    .from("payments")
    .select("id, design_id, status")
    .eq("razorpay_order_id", orderId)
    .single();
  if (!payment) throw new Error("Unknown order");
  if (payment.status !== "paid") {
    await admin.from("payments").update({ status: "paid", razorpay_payment_id: paymentId }).eq("id", payment.id);
    await admin.from("designs").update({ paid: true, paid_at: new Date().toISOString() }).eq("id", payment.design_id);
  }
  return payment.design_id as string;
}

// Razorpay webhook: backup for when the browser closes before verify-payment runs.
// Razorpay dashboard → Webhooks → URL: https://<project>.supabase.co/functions/v1/razorpay-webhook
// Events: payment.captured, order.paid. Deployed with --no-verify-jwt (Razorpay has no login token).
import { markOrderPaid } from "../_shared/http.ts";
import { verifyWebhook } from "../_shared/razorpay.ts";

Deno.serve(async (req) => {
  const raw = await req.text();
  if (!(await verifyWebhook(raw, req.headers.get("x-razorpay-signature") ?? ""))) {
    return new Response("Invalid signature", { status: 400 });
  }
  const event = JSON.parse(raw);
  const payment = event?.payload?.payment?.entity;
  if ((event.event === "payment.captured" || event.event === "order.paid") && payment?.order_id) {
    try {
      await markOrderPaid(payment.order_id, payment.id);
    } catch (e) {
      console.error("webhook", e);
    }
  }
  return new Response("ok");
});

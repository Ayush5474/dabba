import { markOrderPaid } from "@/lib/payments";
import { verifyWebhookSignature } from "@/lib/razorpay";

/**
 * Razorpay webhook (backup for when the browser closes before /verify runs).
 * Dashboard → Webhooks → URL: <site>/api/payments/webhook, events: payment.captured, order.paid.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, signature)) return new Response("Invalid signature", { status: 400 });

  const event = JSON.parse(raw) as {
    event: string;
    payload: { payment?: { entity: { id: string; order_id: string } } };
  };
  const payment = event.payload.payment?.entity;
  if ((event.event === "payment.captured" || event.event === "order.paid") && payment?.order_id) {
    try {
      await markOrderPaid(payment.order_id, payment.id);
    } catch (e) {
      console.error("webhook", e);
    }
  }
  return new Response("ok");
}

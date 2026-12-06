import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Refund & Cancellation Policy — dabba" };

export default function RefundPage() {
  return (
    <Prose title="Refund & Cancellation Policy" updated="[DATE]">
      <p>Every box can be tested for free with a watermarked PDF before you pay, so please test-fold first.</p>
      <h2>When we refund</h2>
      <ul>
        <li>The paid PDF doesn&apos;t match your test PDF, or doesn&apos;t download.</li>
        <li>You were charged twice for the same design.</li>
        <li>The box doesn&apos;t fold correctly at the sizes you entered and we can&apos;t fix it.</li>
      </ul>
      <h2>How</h2>
      <p>Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> within 7 days of payment with your payment ID. Approved refunds go back to the original payment method within 5–7 working days.</p>
      <h2>Cancellation</h2>
      <p>A design is delivered as soon as payment succeeds, so it can&apos;t be cancelled after that, but the refund cases above still apply.</p>
    </Prose>
  );
}

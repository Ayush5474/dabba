import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Contact — dabba" };

export default function ContactPage() {
  return (
    <Prose title="Contact us">
      <p>Questions about a box, a payment or your account? Write to us and we&apos;ll reply within one working day.</p>
      <p>
        Email: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
      </p>
      <p>For a payment issue, include the payment ID from your Account page.</p>
      <h2>Business details</h2>
      <p>[BUSINESS NAME]<br />[ADDRESS], Thane, Maharashtra, India<br />[PHONE]</p>
    </Prose>
  );
}

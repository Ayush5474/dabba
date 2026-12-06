import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "Delivery Policy — dabba" };

export default function DeliveryPage() {
  return (
    <Prose title="Delivery Policy" updated="[DATE]">
      <p>dabba sells digital files only. Nothing is shipped.</p>
      <p>Your print-ready PDF downloads immediately after payment, and stays available under My designs in your account.</p>
      <p>Didn&apos;t get your file? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with your payment ID.</p>
    </Prose>
  );
}

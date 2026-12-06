import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = { title: "For print shops — dabba" };

export default function PrintersPage() {
  return (
    <Prose title="For print shops">
      <p>Customers bring dabba PDFs to print shops every day: true-size files with cut and fold lines, ready for A3 and 13×19 sheets.</p>
      <h2>Get listed (coming soon)</h2>
      <p>We&apos;re building a “print near me” list so customers can send their box straight to a shop nearby. Listing will be free.</p>
      <p>Interested? Email <a href={`mailto:${SUPPORT_EMAIL}?subject=Print shop listing`}>{SUPPORT_EMAIL}</a> with your shop name, area and the sheet sizes you print.</p>
    </Prose>
  );
}

import type { Metadata } from "next";
import { ButtonLink, Container } from "@/components/ui";

export const metadata: Metadata = { title: "Pricing — dabba" };

const plans = [
  { name: "Test", price: "₹0", note: "Try every box for free.", items: ["Unlimited test PDFs", "Watermarked", "Fold on plain paper to check fit"], cta: "Start free" },
  { name: "Per design", price: "₹149", note: "Pay only when the box is right.", items: ["Clean print-ready PDF", "Inserts included", "Re-download any time", "GST invoice"], cta: "Create a box", featured: true },
  { name: "Unlimited", price: "₹399", per: "/month", note: "For brands and designers.", items: ["Unlimited print-ready PDFs", "Priority support", "Coming soon"], cta: "Join the waitlist", soon: true },
];

export default function PricingPage() {
  return (
    <Container className="py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Simple pricing</h1>
      <p className="mt-3 text-lg text-muted">Pay with UPI, cards or netbanking. Prices include GST.</p>
      <div className="mt-10 flex flex-wrap gap-4">
        {plans.map((p) => (
          <div key={p.name} className={`flex flex-[1_1_280px] flex-col rounded-2xl p-7 ${p.featured ? "border-[1.5px] border-ink" : "border border-line"}`}>
            <p className="font-semibold">{p.name}</p>
            <p className="my-3 text-4xl font-semibold tracking-tight">{p.price}{p.per && <span className="text-base font-normal text-muted">{p.per}</span>}</p>
            <p className="text-sm text-muted">{p.note}</p>
            <ul className="my-6 flex flex-col gap-2 text-sm">
              {p.items.map((i) => <li key={i}>— {i}</li>)}
            </ul>
            <ButtonLink href={p.soon ? "/contact" : "/create"} variant={p.featured ? "primary" : "outline"} className="mt-auto">{p.cta}</ButtonLink>
          </div>
        ))}
      </div>
    </Container>
  );
}

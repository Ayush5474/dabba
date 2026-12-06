import Link from "next/link";
import { Logo } from "@/components/Logo";

const cols = [
  { title: "Product", links: [["/create", "Create a box"], ["/pricing", "Pricing"], ["/app", "Get the app"], ["/faq", "FAQ"]] },
  { title: "Company", links: [["/contact", "Contact"], ["/printers", "For print shops"]] },
  { title: "Legal", links: [["/terms", "Terms"], ["/privacy", "Privacy"], ["/refund-policy", "Refunds"], ["/delivery-policy", "Delivery"]] },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-[1120px] flex-wrap gap-10 px-6 py-12">
        <div className="flex-[1_1_220px]">
          <Logo />
          <p className="mt-3 max-w-[260px] text-sm text-muted">Print-ready packaging for small brands in India.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title} className="flex-[1_1_140px]">
            <p className="mb-3 text-sm font-semibold">{c.title}</p>
            <ul className="flex flex-col gap-2 text-sm text-muted">
              {c.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="hover:text-ink">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1120px] px-6 py-5 text-xs text-muted">© 2026 dabba · Made in India</p>
      </div>
    </footer>
  );
}

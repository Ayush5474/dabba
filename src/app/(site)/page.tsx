import Link from "next/link";
import { Dieline } from "@/components/Dieline";
import { StoreBadges } from "@/components/StoreBadges";
import { ButtonLink, Container } from "@/components/ui";
import { tuckEnd } from "@/lib/dieline";
import { STYLES } from "@/lib/design";

const styles = [
  ...STYLES.map((s) => ({ name: s.name, use: s.use, href: `/create?style=${s.id}`, ready: true })),
  { name: "Mailer box", use: "E-commerce, subscription boxes", href: "/contact", ready: false },
];

const plans = [
  { name: "Test", price: "₹0", note: "Watermarked PDF to test-fold on plain paper." },
  { name: "Per design", price: "₹149", note: "Print-ready PDF, inserts included, GST invoice.", featured: true },
  { name: "Unlimited", price: "₹399", per: "/month", note: "For brands and designers. Coming soon." },
];

export default function Home() {
  const { piece } = tuckEnd({ width: 55, depth: 35, height: 115 });
  return (
    <>
      <Container className="flex flex-wrap items-center gap-12 pt-14 pb-16 md:pt-24">
        <div className="flex-[1_1_420px]">
          <p className="mb-4 text-sm text-muted">Packaging design for small brands in India</p>
          <h1 className="text-5xl font-semibold leading-[1.04] tracking-tight md:text-6xl">
            Your box,
            <br />
            ready to print.
          </h1>
          <p className="mt-5 mb-8 max-w-[440px] text-lg leading-relaxed text-muted">
            Enter your product size and logo. Get a print-ready PDF with every cut and fold worked out. Print it at any
            shop near you.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/create">Create a box, free</ButtonLink>
            <ButtonLink href="/app" variant="outline">Get the app</ButtonLink>
          </div>
          <p className="mt-4 text-sm text-muted">No login needed to try.</p>
        </div>
        <div className="flex h-[360px] flex-[1_1_420px] items-center justify-center rounded-3xl bg-surface p-8 md:h-[420px] md:p-10">
          <Dieline piece={piece} art={{ brand: "YOUR BRAND", line2: "Eau de Parfum · 50 ml" }} className="h-full w-full" />
        </div>
      </Container>

      <section id="how" className="border-t border-line">
        <Container className="flex flex-wrap gap-10 py-16">
          {[
            ["01", "Enter the size", "Width, depth and height of your product. We calculate the box and the inserts."],
            ["02", "Add your design", "Logo, brand name and a second line on the front panel."],
            ["03", "Test, then print", "Free test PDF to fold on plain paper. Happy? Pay ₹149 with UPI for the clean file."],
          ].map(([n, t, d]) => (
            <div key={n} className="flex-[1_1_260px]">
              <p className="mb-3 text-sm text-muted">{n}</p>
              <h3 className="mb-2 text-lg font-semibold">{t}</h3>
              <p className="leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </Container>
      </section>

      <section id="styles" className="bg-surface">
        <Container className="py-16">
          <h2 className="mb-2 text-3xl font-semibold tracking-tight">Boxes, sleeves and labels</h2>
          <p className="mb-7 text-muted">Pick what you&apos;re packing. Every size is calculated for you.</p>
          <div className="flex flex-wrap gap-4">
            {styles.map((s) => (
              <Link
                key={s.name}
                href={s.href}
                className="flex flex-[1_1_220px] flex-col gap-1 rounded-2xl bg-white p-6 transition hover:shadow-sm"
              >
                <span className="font-semibold">{s.name}</span>
                <span className="text-sm text-muted">{s.use}</span>
                <span className="mt-3 text-xs text-muted">{s.ready ? "Available now →" : "Coming soon"}</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section id="pricing">
        <Container className="py-16">
          <h2 className="mb-7 text-3xl font-semibold tracking-tight">Simple pricing</h2>
          <div className="flex flex-wrap gap-4">
            {plans.map((p) => (
              <div key={p.name} className={`flex-[1_1_280px] rounded-2xl p-7 ${p.featured ? "border-[1.5px] border-ink" : "border border-line"}`}>
                <p className="font-semibold">{p.name}</p>
                <p className="my-3 text-4xl font-semibold tracking-tight">
                  {p.price}
                  {p.per && <span className="text-base font-normal text-muted">{p.per}</span>}
                </p>
                <p className="text-sm leading-relaxed text-muted">{p.note}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-muted">Pay with UPI, cards or netbanking.</p>
        </Container>
      </section>

      <section className="bg-ink text-white">
        <Container className="flex flex-wrap items-center justify-between gap-8 py-14">
          <div className="max-w-[480px]">
            <h2 className="text-3xl font-semibold tracking-tight">Take dabba to the print shop</h2>
            <p className="mt-3 text-[#c9c9c9]">
              The app keeps every design on your phone, so you can re-download and share the PDF right at the counter.
            </p>
          </div>
          <div className="[&_a]:bg-white [&_a]:text-ink [&_span[aria-disabled]]:bg-white [&_span[aria-disabled]]:text-ink">
            <StoreBadges />
          </div>
        </Container>
      </section>
    </>
  );
}

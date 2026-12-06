import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Dieline } from "@/components/Dieline";
import { tuckEnd } from "@/lib/dieline";

const styles = [
  { name: "Tuck end", use: "Perfume, cosmetics", ready: true },
  { name: "Mailer", use: "E-commerce, gifts", ready: false },
  { name: "Lid box", use: "Sweets, hampers", ready: false },
  { name: "Sleeve", use: "Soaps, candles", ready: false },
];

const plans = [
  { name: "Test", price: "₹0", note: "Watermarked PDF to test-fold on plain paper." },
  { name: "Per design", price: "₹149", note: "Print-ready PDF, inserts included, GST invoice.", featured: true },
  { name: "Unlimited", price: "₹399", per: "/month", note: "For brands and designers making many boxes." },
];

export default function Home() {
  const { piece } = tuckEnd({ width: 55, depth: 35, height: 115 });
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-8 gap-y-4 px-6 py-4">
          <Logo />
          <nav aria-label="Main" className="flex flex-1 flex-wrap gap-6 text-sm text-muted">
            <a href="#how">How it works</a>
            <a href="#styles">Box styles</a>
            <a href="#pricing">Pricing</a>
          </nav>
          <Link href="/create" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white">
            Start free
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-12 px-6 pt-16 pb-16 md:pt-24">
          <div className="flex-[1_1_420px]">
            <p className="mb-4 text-sm text-muted">Packaging design for small brands in India</p>
            <h1 className="text-5xl font-semibold leading-[1.04] tracking-tight md:text-6xl">
              Your box,
              <br />
              ready to print.
            </h1>
            <p className="mt-5 mb-8 max-w-[440px] text-lg leading-relaxed text-muted">
              Enter your product size and logo. Get a print-ready PDF with every cut and fold worked out. Print it at
              any shop near you.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/create" className="rounded-full bg-ink px-6 py-3.5 font-medium text-white">
                Create a box, free
              </Link>
              <a href="#styles" className="rounded-full border border-[#dcdcdc] px-6 py-3.5 font-medium">
                See box styles
              </a>
            </div>
          </div>
          <div className="flex h-[420px] flex-[1_1_420px] items-center justify-center rounded-3xl bg-surface p-10">
            <Dieline piece={piece} brand="YOUR BRAND" className="h-full w-full" />
          </div>
        </section>

        <section id="how" className="border-t border-line">
          <div className="mx-auto flex max-w-[1120px] flex-wrap gap-10 px-6 py-16">
            {[
              ["01", "Enter the size", "Width, depth and height of your product. We calculate the box and inserts."],
              ["02", "Add your design", "Logo, name and details on each side, inside the safe print area."],
              ["03", "Print, cut, fold", "Download the PDF on A4, A3 or 13×19 and print it at any local shop."],
            ].map(([n, t, d]) => (
              <div key={n} className="flex-[1_1_260px]">
                <p className="mb-3 text-sm text-muted">{n}</p>
                <h3 className="mb-2 text-lg font-semibold">{t}</h3>
                <p className="leading-relaxed text-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="styles" className="bg-surface">
          <div className="mx-auto max-w-[1120px] px-6 py-16">
            <h2 className="mb-7 text-3xl font-semibold tracking-tight">Box styles</h2>
            <div className="flex flex-wrap gap-4">
              {styles.map((s) => (
                <div key={s.name} className="flex flex-[1_1_220px] flex-col gap-1 rounded-2xl bg-white p-6">
                  <span className="font-semibold">{s.name}</span>
                  <span className="text-sm text-muted">{s.use}</span>
                  {!s.ready && <span className="mt-3 text-xs text-muted">Coming soon</span>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing">
          <div className="mx-auto max-w-[1120px] px-6 py-16">
            <h2 className="mb-7 text-3xl font-semibold tracking-tight">Simple pricing</h2>
            <div className="flex flex-wrap gap-4">
              {plans.map((p) => (
                <div
                  key={p.name}
                  className={`flex-[1_1_280px] rounded-2xl p-7 ${p.featured ? "border-[1.5px] border-ink" : "border border-line"}`}
                >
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
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-4 px-6 py-7 text-sm text-muted">
          <span>© 2026 dabba · Made in India</span>
          <span className="flex gap-5">
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
            <a href="#">Refunds</a>
            <a href="#">Contact</a>
          </span>
        </div>
      </footer>
    </>
  );
}

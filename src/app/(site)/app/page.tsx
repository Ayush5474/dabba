import type { Metadata } from "next";
import { StoreBadges } from "@/components/StoreBadges";
import { ButtonLink, Container } from "@/components/ui";
import { InstallButton } from "./InstallButton";

export const metadata: Metadata = {
  title: "Get the dabba app",
  description: "dabba for Android and iPhone: your box designs in your pocket.",
};

const benefits = [
  ["All your designs, one tap away", "Open any saved box and re-download the PDF at the print shop counter, no laptop needed."],
  ["Stay logged in", "No passwords every time. Your account and purchases are always there."],
  ["Share straight to your printer", "Send the PDF to the shop on WhatsApp or email right from the app."],
  ["Order updates", "Get notified when payments go through and new box styles arrive."],
];

export default function AppPage() {
  return (
    <>
      <section>
        <Container className="flex flex-wrap items-center gap-12 py-16 md:py-24">
          <div className="flex-[1_1_420px]">
            <p className="mb-4 text-sm text-muted">Android & iPhone</p>
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight">Your boxes,<br />in your pocket.</h1>
            <p className="mt-5 mb-8 max-w-[460px] text-lg leading-relaxed text-muted">
              The dabba app does everything the website does, plus quick access to your saved designs at the print shop.
            </p>
            <StoreBadges />
            <div className="mt-6 flex flex-col gap-2 text-sm text-muted">
              <InstallButton />
              <span>Prefer the browser? Everything works on the website too: same account, same designs.</span>
            </div>
          </div>
          <div className="flex flex-[1_1_320px] justify-center">
            <div className="flex h-[480px] w-[240px] flex-col rounded-[36px] border-[10px] border-ink bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-[3px] bg-accent" />
                <span className="font-semibold">dabba</span>
              </div>
              <p className="mt-10 text-2xl font-semibold leading-tight tracking-tight">Your box,<br />ready to print.</p>
              <span className="mt-6 flex h-11 items-center justify-center rounded-full bg-ink text-sm text-white">Create a box</span>
              <div className="mt-6 flex flex-col divide-y divide-line text-sm">
                {["Rose Noir · Paid", "Candle box · Draft", "Soap sleeve · Draft"].map((t) => (
                  <span key={t} className="py-3">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-surface">
        <Container className="py-16">
          <h2 className="mb-8 text-3xl font-semibold tracking-tight">Why use the app</h2>
          <div className="flex flex-wrap gap-4">
            {benefits.map(([t, d]) => (
              <div key={t} className="flex-[1_1_240px] rounded-2xl bg-white p-6">
                <h3 className="mb-2 font-semibold">{t}</h3>
                <p className="text-sm leading-relaxed text-muted">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section>
        <Container className="flex flex-wrap items-center justify-between gap-6 py-16">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">No app? No problem.</h2>
            <p className="mt-2 text-muted">Design, pay with UPI and download right here on the website.</p>
          </div>
          <ButtonLink href="/create">Use the website</ButtonLink>
        </Container>
      </section>
    </>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { useUser } from "@/lib/useUser";

const links = [
  { href: "/#how", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/app", label: "Get the app" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  const { user, loading } = useUser();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1120px] items-center gap-8 px-6 py-3">
        <Logo />
        <nav aria-label="Main" className="hidden flex-1 gap-6 text-sm text-muted md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-ink">{l.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {!loading && !user && (
            <Link href="/login" className="hidden px-3 py-2 text-sm sm:block">Log in</Link>
          )}
          {!loading && user && (
            <Link href="/designs" className="hidden px-3 py-2 text-sm sm:block">My designs</Link>
          )}
          <Link href="/create" className="rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white">
            Create a box
          </Link>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex size-11 items-center justify-center md:hidden"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="flex flex-col border-t border-line px-6 py-2 md:hidden">
          {[...links, user ? { href: "/account", label: "Account" } : { href: "/login", label: "Log in" }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-[15px]">
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

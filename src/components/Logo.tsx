import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="size-3.5 rounded-[3px] bg-accent" aria-hidden />
      <span className="text-lg font-semibold tracking-tight">dabba</span>
    </Link>
  );
}

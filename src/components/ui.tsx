import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const base = "inline-flex items-center justify-center rounded-full font-medium transition disabled:opacity-40 disabled:pointer-events-none";
const variants = {
  primary: "bg-ink text-white hover:bg-[#333]",
  outline: "border border-[#dcdcdc] hover:border-ink",
  ghost: "hover:bg-surface",
};
const sizes = { sm: "h-10 px-4 text-sm", md: "h-12 px-6 text-[15px]" };

type Variant = keyof typeof variants;
type Size = keyof typeof sizes;

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}

export function Input({ label, hint, ...props }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <input
        className="h-12 rounded-xl border border-[#dcdcdc] px-4 text-[15px] outline-none focus:border-ink focus-visible:ring-2 focus-visible:ring-ink/20"
        {...props}
      />
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Alert({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: ReactNode }) {
  const tones = {
    info: "bg-surface text-ink",
    error: "bg-[#fdecea] text-[#8a1c0e]",
    success: "bg-[#e7f3ea] text-[#1f5a35]",
  };
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${tones[tone]}`}>
      {children}
    </p>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1120px] px-6 ${className}`}>{children}</div>;
}

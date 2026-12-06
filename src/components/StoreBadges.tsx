import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/config";

function Badge({ href, store, label }: { href: string; store: string; label: string }) {
  const content = (
    <>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        {store === "Google Play" ? (
          <path d="M4 3l11 9-11 9V3zm11 9l4-3 1.5 1c1 .6 1 1.4 0 2L19 13l-4-1z" fill="currentColor" />
        ) : (
          <path d="M16 3c.1 1.2-.4 2.3-1.1 3.1-.7.8-1.8 1.4-2.8 1.3-.1-1.1.4-2.3 1.1-3 .7-.8 1.9-1.4 2.8-1.4zM19.5 17c-.5 1.1-.7 1.6-1.4 2.6-.9 1.4-2.2 3.1-3.8 3.1-1.4 0-1.8-.9-3.7-.9s-2.3.9-3.7.9C5.3 22.7 4 21.1 3.1 19.7.6 15.9.3 11.4 1.9 9c1.1-1.7 2.9-2.7 4.6-2.7 1.7 0 2.8.9 4.2.9 1.4 0 2.2-.9 4.2-.9 1.5 0 3.1.8 4.2 2.2-3.7 2-3.1 7.3.4 8.5z" fill="currentColor" />
        )}
      </svg>
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[10px] opacity-80">{href ? label : "Coming soon on"}</span>
        <span className="text-[15px] font-semibold">{store}</span>
      </span>
    </>
  );
  const cls = "inline-flex h-14 min-w-[180px] items-center gap-3 rounded-xl bg-ink px-4 text-white";
  return href ? (
    <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{content}</a>
  ) : (
    <span className={`${cls} opacity-60`} aria-disabled="true">{content}</span>
  );
}

export function StoreBadges() {
  return (
    <div className="flex flex-wrap gap-3">
      <Badge href={PLAY_STORE_URL} store="Google Play" label="Get it on" />
      <Badge href={APP_STORE_URL} store="App Store" label="Download on the" />
    </div>
  );
}

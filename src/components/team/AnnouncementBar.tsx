import type { Announcement } from "@/lib/content/schemas";

/** Marquee bar for the newest announcement. Renders nothing without announcements. */
export default function AnnouncementBar({ items, lang }: { items: Announcement[]; lang: "zh" | "en" }) {
  const a = [...items].sort((x, y) => y.date.localeCompare(x.date))[0];
  if (!a) return null;
  const text = (
    <span className="mx-8 inline-block whitespace-nowrap">
      <span className="mr-3 rounded bg-brand px-2 py-0.5 text-xs font-bold">{a.title[lang]}</span>
      {a.body[lang]}
    </span>
  );
  const inner = (
    <div className="overflow-hidden border-y border-brand/60 bg-panel py-3 text-sm" data-testid="announcement-bar">
      {text}
    </div>
  );
  return a.link ? (
    <a href={a.link} target={a.link.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="block">
      {inner}
    </a>
  ) : (
    inner
  );
}

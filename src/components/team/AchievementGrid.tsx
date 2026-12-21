import type { Achievement } from "@/lib/content/schemas";

export default function AchievementGrid({ items, lang }: { items: Achievement[]; lang: "zh" | "en" }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((a, i) => (
        <div key={i} className="rounded border border-line bg-panel p-6">
          <span className="font-display text-xs tracking-[0.2em] text-brand-ink">{a.date}</span>
          <h3 className="mt-2 text-lg font-bold">{a.title[lang]}</h3>
          {a.description && <p className="mt-2 text-sm text-muted">{a.description[lang]}</p>}
        </div>
      ))}
    </div>
  );
}

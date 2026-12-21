import type { Milestone } from "@/lib/content/schemas";

export default function Timeline({ items, lang }: { items: Milestone[]; lang: "zh" | "en" }) {
  return (
    <ul className="divide-y divide-gray-line border-y border-gray-line">
      {items.map((m, i) => (
        <li key={i} className="flex gap-6 py-4">
          <span className="w-16 shrink-0 font-display text-lg text-red">{m.date}</span>
          <span>{m.title[lang]}</span>
        </li>
      ))}
    </ul>
  );
}

import type { Funkdation } from "@/lib/content/schemas";

export default function BarChart({ editions, lang }: { editions: NonNullable<Funkdation["editions"]>; lang: "zh" | "en" }) {
  return (
    <ul className="space-y-5">
      {editions.map((e, i) => (
        <li key={i}>
          <div className="mb-1 flex flex-wrap justify-between gap-2 text-sm font-bold">
            <span>{e.label[lang]}</span>
            <span className="text-muted">{e.stats[lang]}</span>
          </div>
          <div className="h-3 bg-line">
            <div data-value={e.value} className="h-full bg-brand" style={{ width: `${e.value}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

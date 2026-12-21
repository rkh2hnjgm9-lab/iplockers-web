import type { Funkdation } from "@/lib/content/schemas";

export default function BarChart({ editions, lang }: { editions: NonNullable<Funkdation["editions"]>; lang: "zh" | "en" }) {
  return (
    <ul className="space-y-5">
      {editions.map((e, i) => (
        <li key={i}>
          <div className="mb-1 flex flex-wrap justify-between gap-2 text-sm font-bold">
            <span>{e.label[lang]}</span>
            <span className="text-gray">{e.stats[lang]}</span>
          </div>
          <div className="h-3 bg-gray-line">
            <div data-value={e.value} className="h-full bg-red" style={{ width: `${e.value}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

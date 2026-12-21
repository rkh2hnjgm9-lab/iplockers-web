import type { FaqItem } from "@/lib/content/schemas";

export default function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3">
      {items.map((it) => (
        <details key={it.q} className="group rounded border border-line bg-panel p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between font-bold">
            {it.q}
            <span className="text-lg leading-none text-brand-ink transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

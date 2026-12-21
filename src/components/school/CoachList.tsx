import type { Coach } from "@/lib/content/schemas";
import { assetUrl } from "@/lib/assets";

export default function CoachList({ coaches }: { coaches: Coach[] }) {
  return (
    <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
      {coaches.map((c) => (
        <div key={c.name} className="rounded border border-line bg-panel p-5">
          {c.image && <img src={assetUrl(c.image)} alt={c.name} className="mb-4 aspect-square w-full rounded object-cover" />}
          <h3 className="font-bold">{c.name}</h3>
          <p className="text-sm text-brand-ink">{c.title}</p>
          <p className="mt-2 text-sm text-muted">{c.bio}</p>
        </div>
      ))}
    </div>
  );
}

import { loadSite } from "@/lib/content/load";

export default function SiteFooter({ lang }: { lang: "zh" | "en" }) {
  const s = loadSite();
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
  return (
    <footer className="border-t border-line bg-canvas-alt">
      <div className="mx-auto grid max-w-[1180px] gap-8 px-6 py-12 text-sm text-muted md:grid-cols-2">
        <div className="space-y-1">
          <p className="font-display text-lg text-ink">{s.name}</p>
          <p>{s.address[lang]}</p>
          <p><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></p>
          <p><a href={`mailto:${s.email}`}>{s.email}</a></p>
          <p>{s.registration[lang]}</p>
        </div>
        <div className="flex gap-6 md:justify-end">
          <a href={s.social.instagram} {...ext} className="hover:text-ink">Instagram</a>
          <a href={s.social.youtube} {...ext} className="hover:text-ink">YouTube</a>
          <a href={s.social.line} {...ext} className="hover:text-ink">LINE</a>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} {s.name}
      </p>
    </footer>
  );
}

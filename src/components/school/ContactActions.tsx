import { loadSite } from "@/lib/content/load";

/** LINE + phone only. An inquiry-form button is added once a form URL exists in content. */
export default function ContactActions() {
  const s = loadSite();
  return (
    <div className="flex flex-wrap gap-4">
      <a href={s.social.line} target="_blank" rel="noopener noreferrer"
        className="rounded bg-red px-5 py-3 text-sm font-bold">LINE 詢價</a>
      <a href={`tel:${s.phone.replace(/\s/g, "")}`}
        className="rounded border border-gray-line px-5 py-3 text-sm font-bold">電話 {s.phone}</a>
    </div>
  );
}

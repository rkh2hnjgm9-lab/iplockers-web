import { loadSite } from "@/lib/content/load";

/** The only place a Google Maps iframe is created. */
export default function MapEmbed() {
  const addr = loadSite().address.zh;
  const src = `https://www.google.com/maps?q=${encodeURIComponent(addr)}&output=embed`;
  return (
    <iframe
      src={src}
      title={`地圖：${addr}`}
      width="100%"
      height="420"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="border border-gray-line"
    />
  );
}

import type { Site, Workshop } from "./content/schemas";
import { BASE_URL } from "./seo";

const CONTEXT = "https://schema.org";
const SCHOOL_NAME = "IP LOCKERS Training Skool";

/** Address comes from content/site.yaml ("台北市萬華區柳州街80號3樓"); split into schema.org parts. */
function postalAddress(site: Site) {
  const m = /^(台北市)(萬華區)(.+)$/.exec(site.address.zh);
  if (!m) throw new Error(`site.address.zh 格式無法拆解: ${site.address.zh}`);
  return {
    "@type": "PostalAddress",
    streetAddress: m[3],
    addressLocality: m[2],
    addressRegion: m[1],
    addressCountry: "TW",
  } as const;
}

export function danceGroupLd(site: Site, lang: "zh" | "en") {
  return {
    "@context": CONTEXT,
    "@type": "DanceGroup",
    name: "IP LOCKERS",
    foundingDate: "2009",
    url: BASE_URL + (lang === "zh" ? "/team/" : "/en/team/"),
    inLanguage: lang,
    sameAs: [site.social.instagram, site.social.youtube],
  };
}

export function localBusinessLd(site: Site) {
  return {
    "@context": CONTEXT,
    "@type": "LocalBusiness",
    name: SCHOOL_NAME,
    url: BASE_URL + "/school/",
    telephone: site.phone,
    email: site.email,
    address: postalAddress(site),
    sameAs: [site.social.instagram],
  };
}

export function eventLd(workshop: Workshop, site: Site) {
  const at = (t?: string) => (workshop.date && t ? `${workshop.date}T${t}:00+08:00` : undefined);
  return {
    "@context": CONTEXT,
    "@type": "Event",
    name: workshop.title,
    description: workshop.description,
    url: `${BASE_URL}/school/workshops/${workshop.slug}/`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    ...(workshop.date ? { startDate: at(workshop.startTime) ?? workshop.date } : {}),
    ...(workshop.date && workshop.endTime ? { endDate: at(workshop.endTime) } : {}),
    location: { "@type": "Place", name: SCHOOL_NAME, address: postalAddress(site) },
    ...(workshop.price !== undefined
      ? {
          offers: {
            "@type": "Offer",
            price: String(workshop.price),
            priceCurrency: "TWD",
            url: site.social.line,
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };
}

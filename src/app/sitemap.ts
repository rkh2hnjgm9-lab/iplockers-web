import type { MetadataRoute } from "next";
import { BASE_URL } from "../lib/seo";
import { allRoutes } from "../lib/routes";
import { isIndexable } from "../lib/visibility";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  for (const r of allRoutes()) {
    if (!isIndexable(r.key)) continue;
    out.push({ url: BASE_URL + r.zh });
    if (r.en) out.push({ url: BASE_URL + r.en });
  }
  return out;
}

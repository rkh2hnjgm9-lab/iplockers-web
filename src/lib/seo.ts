import type { Metadata } from "next";
import { getVisibility, isBuilt, isIndexable, type RouteKey } from "./visibility";
import { routePath } from "./routes";
import { BASE_URL } from "./base-url";
import { absoluteAssetUrl } from "./assets";

export { BASE_URL };

export function pageMetadata(
  key: RouteKey | string,
  opts: { title: string; description: string; lang: "zh" | "en"; image?: string },
): Metadata {
  const path = routePath(key, opts.lang);
  if (path === undefined) throw new Error(`沒有此語言的路由: ${key} (${opts.lang})`);
  const url = BASE_URL + path;
  const zh = routePath(key, "zh");
  const en = routePath(key, "en");
  const bilingual = zh !== undefined && en !== undefined && isBuilt(key) && isIndexable(key);
  const images = opts.image ? [{ url: absoluteAssetUrl(opts.image) }] : undefined;
  const m: Metadata = {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical: url,
      ...(bilingual ? { languages: { "zh-Hant": BASE_URL + zh, en: BASE_URL + en } } : {}),
    },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      locale: opts.lang === "zh" ? "zh_TW" : "en_US",
      type: "website",
      ...(images ? { images } : {}),
    },
  };
  if (getVisibility(key) === "noindex") m.robots = { index: false };
  return m;
}

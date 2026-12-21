import Link from "next/link";
import { isBuilt } from "@/lib/visibility";
import { routePath } from "@/lib/routes";
import { loadSite } from "@/lib/content/load";

export type Area = "home" | "team" | "school";
type Lang = "zh" | "en";

const NAV: Record<Area, { key: string; zh: string; en: string }[]> = {
  home: [
    { key: "team", zh: "舞團", en: "Team" },
    { key: "school", zh: "教室", en: "School" },
  ],
  team: [
    { key: "team", zh: "首頁", en: "Home" },
    { key: "team.about", zh: "關於我們", en: "About" },
    { key: "team.highlights", zh: "精彩時刻", en: "Highlights" },
    { key: "team.funkdation", zh: "FUNKDATION", en: "FUNKDATION" },
    { key: "team.training", zh: "培訓", en: "Training" },
    { key: "team.announcements", zh: "公告", en: "News" },
    { key: "team.contact", zh: "合作接洽", en: "Contact" },
  ],
  school: [
    { key: "school", zh: "教室首頁", en: "School" },
    { key: "school.dance", zh: "舞蹈課", en: "Dance" },
    { key: "school.training", zh: "體能訓練", en: "Training" },
    { key: "school.workshops", zh: "研習", en: "Workshops" },
    { key: "school.rental", zh: "場地租借", en: "Rental" },
    { key: "school.coaches", zh: "師資", en: "Coaches" },
    { key: "school.faq", zh: "常見問題", en: "FAQ" },
    { key: "school.location", zh: "交通資訊", en: "Location" },
  ],
};

export default function SiteHeader({
  area, lang, routeKey,
}: { area: Area; lang: Lang; routeKey: string }) {
  const items = NAV[area].filter((i) => isBuilt(i.key));
  const other: Lang = lang === "zh" ? "en" : "zh";
  const mirror = area === "team" && isBuilt(routeKey) ? routePath(routeKey, other) : undefined;
  const site = loadSite();
  const homeHref = area === "home" ? "/" : area === "team" ? routePath("team", lang)! : "/school/";

  const links = items.map((i) => (
    <Link key={i.key} href={routePath(i.key, lang) ?? routePath(i.key, "zh")!}
      className="block py-2 text-sm text-white/80 hover:text-white md:py-0">
      {i[lang]}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-50 border-b border-gray-line bg-black/95 backdrop-blur">
      <nav className="mx-auto flex max-w-[1180px] items-center justify-between gap-6 px-6 py-4">
        <Link href={homeHref} className="font-display text-lg tracking-wide">
          {site.name}{area === "school" ? <span className="ml-2 text-xs text-gray">Training Skool</span> : null}
        </Link>
        <div className="hidden items-center gap-6 md:flex">
          {links}
          {area !== "home" && (
            <Link href="/" className="text-xs text-gray hover:text-white">{lang === "zh" ? "回入口" : "Portal"}</Link>
          )}
          {mirror && (
            <Link href={mirror} className="rounded border border-gray-line px-2 py-1 text-xs hover:border-red">
              {lang === "zh" ? "EN" : "中文"}
            </Link>
          )}
        </div>
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none text-sm">{lang === "zh" ? "選單" : "Menu"}</summary>
          <div className="absolute right-0 mt-3 w-48 rounded border border-gray-line bg-panel px-4 py-2">
            {links}
            {area !== "home" && (
              <Link href="/" className="block py-2 text-sm text-gray">{lang === "zh" ? "回入口" : "Portal"}</Link>
            )}
            {mirror && <Link href={mirror} className="block py-2 text-sm text-red">{lang === "zh" ? "EN" : "中文"}</Link>}
          </div>
        </details>
      </nav>
    </header>
  );
}

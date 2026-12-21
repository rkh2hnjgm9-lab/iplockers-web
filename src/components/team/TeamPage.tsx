import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Section from "@/components/Section";
import VideoCard from "@/components/team/VideoCard";
import Timeline from "@/components/team/Timeline";
import BarChart from "@/components/team/BarChart";
import AchievementGrid from "@/components/team/AchievementGrid";
import AnnouncementBar from "@/components/team/AnnouncementBar";
import { loadSite, loadTeam } from "@/lib/content/load";
import { renderMarkdown } from "@/lib/content/markdown";
import { parsePage, parsePairs, plainText, type PageSection } from "@/lib/content/sections";
import type { TeamPageKey } from "@/lib/content/schemas";
import { isBuilt } from "@/lib/visibility";
import { routePath } from "@/lib/routes";

type Lang = "zh" | "en";

export const routeKeyOf = (k: TeamPageKey) => (k === "home" ? "team" : `team.${k}`);

const L = {
  zh: {
    about: "認識我們", contact: "合作洽談", cta: "聯絡我們", email: "Email 洽詢", call: "電話聯繫",
    subject: "合作洽談", lineLabel: "LINE", addr: "地址", formTitle: "合作洽談表單",
  },
  en: {
    about: "About Us", contact: "Get in Touch", cta: "Contact Us", email: "Email Us", call: "Call Us",
    subject: "Partnership Inquiry", lineLabel: "LINE", addr: "ADDRESS", formTitle: "Inquiry form",
  },
} as const;

/** metadata helper shared by every team page */
export function teamMeta(key: TeamPageKey, lang: Lang) {
  const p = parsePage(loadTeam().pages[key][lang]);
  return {
    title: p.title ? `${p.title} | IP LOCKERS` : "IP LOCKERS",
    description: plainText(p.lead).slice(0, 160) || "IP LOCKERS",
    lang,
  };
}

function Prose({ md }: { md: string }) {
  if (!md) return null;
  return <div className="prose-dark" dangerouslySetInnerHTML={{ __html: renderMarkdown(md) }} />;
}

function ContactCards({ lang }: { lang: Lang }) {
  const s = loadSite();
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
  const cards: { h: string; node: React.ReactNode }[] = [
    { h: "EMAIL", node: <a href={`mailto:${s.email}`}>{s.email}</a> },
    { h: "PHONE", node: <a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a> },
    { h: L[lang].addr, node: <p>{s.address[lang]}</p> },
    { h: "LINE", node: <a href={s.social.line} {...ext}>@iplockers</a> },
    { h: "INSTAGRAM", node: <a href={s.social.instagram} {...ext}>@iplockers</a> },
    { h: "YOUTUBE", node: <a href={s.social.youtube} {...ext}>@iplockers5956</a> },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <div key={c.h} className="rounded border border-line bg-panel p-5">
          <h3 className="font-display text-xs tracking-[0.2em] text-brand-ink">{c.h}</h3>
          <div className="mt-2 break-all">{c.node}</div>
        </div>
      ))}
    </div>
  );
}

function SectionBody({ s, lang }: { s: PageSection; lang: Lang }) {
  const team = loadTeam();
  const site = loadSite();
  const vids = (cats: string[], max?: number) =>
    team.videos.filter((v) => cats.includes(v.category)).slice(0, max);
  const grid = (list: ReturnType<typeof vids>) => (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((v) => <VideoCard key={v.youtube} id={v.youtube} title={v.title[lang]} lang={lang} />)}
    </div>
  );
  switch (s.id) {
    case "stats":
      return (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {parsePairs(s.body).map(([n, label]) => (
            <div key={label} className="text-center">
              <div className="font-display text-4xl text-brand-ink">{n}</div>
              <div className="mt-1 text-sm text-muted">{label}</div>
            </div>
          ))}
        </div>
      );
    case "achievements":
      return (<><AchievementGrid items={team.achievements} lang={lang} /><div className="mt-8"><Prose md={s.body} /></div></>);
    case "milestones":
      return <Timeline items={team.milestones} lang={lang} />;
    case "videos-battle":
      return (<><Prose md={s.body} />{grid(vids(["battle"]))}</>);
    case "videos-event":
      return (<><Prose md={s.body} />{grid(vids(["event"]))}</>);
    case "cases":
      return (<><Prose md={s.body} /><div className="mt-8">{grid(vids(["event", "performance"], 3))}</div></>);
    case "meta": {
      const f = team.funkdation;
      return (
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <ul className="divide-y divide-line border-y border-line">
              {(f.details ?? []).map((d, i) => (
                <li key={i} className="flex gap-4 py-3">
                  <span className="w-16 shrink-0 font-bold text-brand-ink">{d.k[lang]}</span>
                  <span>{d.v[lang]}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Prose md={s.body} />
          </div>
        </div>
      );
    }
    case "bars":
      return (<><BarChart editions={team.funkdation.editions ?? []} lang={lang} /><div className="mt-10"><Prose md={s.body} /></div></>);
    case "form":
      return (
        <>
          <Prose md={s.body} />
          <iframe
            src="https://www.surveycake.com/s/Beqlg"
            title={L[lang].formTitle}
            width="100%"
            height="900"
            className="mt-6 border border-line bg-white"
          />
          <div className="mt-6 flex flex-wrap gap-4">
            <a href={`mailto:${site.email}?subject=${encodeURIComponent(L[lang].subject)}`}
              className="rounded bg-brand px-5 py-3 text-sm font-bold">{L[lang].email}</a>
            <a href={`tel:${site.phone.replace(/\s/g, "")}`}
              className="rounded border border-line px-5 py-3 text-sm font-bold">{L[lang].call}</a>
          </div>
        </>
      );
    case "cards":
      return (<><ContactCards lang={lang} /><div className="mt-8"><Prose md={s.body} /></div></>);
    case "announcements":
      return isBuilt("team.announcements") ? <AnnouncementBar items={team.announcements} lang={lang} /> : null;
    default:
      return <Prose md={s.body} />;
  }
}

export default function TeamPage({ pageKey, lang }: { pageKey: TeamPageKey; lang: Lang }) {
  const key = routeKeyOf(pageKey);
  const page = parsePage(loadTeam().pages[pageKey][lang]);
  const contactHref = routePath("team.contact", lang)!;
  const aboutHref = routePath("team.about", lang)!;
  const isHome = pageKey === "home";
  return (
    <>
      <SiteHeader area="team" lang={lang} routeKey={key} />
      <main>
        <section className={`bg-canvas px-6 ${isHome ? "py-28 text-center" : "py-16"}`}>
          <div className="mx-auto max-w-[1180px]">
            {page.eyebrow && <div className="font-display text-xs tracking-[0.3em] text-brand-ink">{page.eyebrow}</div>}
            <h1 className={`mt-4 font-display ${isHome ? "text-5xl md:text-7xl" : "text-4xl md:text-5xl"}`}>{page.title || "IP LOCKERS"}</h1>
            {page.lead && (
              <div className={`mt-6 max-w-2xl text-muted ${isHome ? "mx-auto" : ""}`}>
                <Prose md={page.lead} />
              </div>
            )}
            {isHome && (
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link href={aboutHref} className="rounded border border-line px-5 py-3 text-sm font-bold">{L[lang].about}</Link>
                <Link href={contactHref} className="rounded bg-brand px-5 py-3 text-sm font-bold">{L[lang].contact}</Link>
              </div>
            )}
          </div>
        </section>

        {page.sections.map((s, i) => {
          if (s.id === "announcements" && !isBuilt("team.announcements")) return null;
          const alt = i % 2 === 1;
          if (s.id === "cta") {
            return (
              <section key={i} className="bg-brand px-6 py-16 text-center">
                <h2 className="text-2xl font-bold md:text-3xl">{s.title}</h2>
                <div className="mx-auto mt-3 max-w-xl"><Prose md={s.body} /></div>
                <Link href={contactHref} className="mt-6 inline-block rounded bg-ink px-6 py-3 text-sm font-bold text-brand">{L[lang].cta}</Link>
              </section>
            );
          }
          return (
            <div key={i} id={s.id}>
              <Section eyebrow={s.eyebrow} title={s.title || undefined} alt={alt} testId={s.id ? `section-${s.id}` : undefined}>
                <SectionBody s={s} lang={lang} />
              </Section>
            </div>
          );
        })}
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}

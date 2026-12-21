import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Section from "@/components/Section";
import { isBuilt } from "@/lib/visibility";
import { loadTeam } from "@/lib/content/load";

export default function Home() {
  const announcements = isBuilt("team.announcements")
    ? [...loadTeam().announcements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
    : [];
  return (
    <>
      <SiteHeader area="home" lang="zh" routeKey="home" />
      <main>
        <section className="relative bg-canvas px-6 py-28 text-center">
          <div className="mx-auto max-w-[1180px]">
            <div className="font-display text-xs tracking-[0.3em] text-brand-ink">SINCE 2009 · TAIPEI, TAIWAN</div>
            <h1 className="mt-4 font-display text-5xl md:text-7xl">IP LOCKERS</h1>
            <p className="mx-auto mt-6 max-w-xl text-muted">
              台灣指標性職業街舞團體，與屬於舞者的訓練教室。
            </p>
          </div>
        </section>

        <Section>
          <div className="grid gap-6 md:grid-cols-2">
            <Link href="/team/" className="block rounded border border-line bg-panel p-8 transition hover:border-brand">
              <span className="font-display text-xs tracking-[0.2em] text-brand-ink">DANCE TEAM</span>
              <h2 className="mt-2 text-2xl font-bold">舞團</h2>
              <p className="mt-3 text-sm text-muted">團隊故事、賽事戰績、FUNKDATION 與合作接洽。</p>
            </Link>
            <div className="rounded border border-line bg-panel p-8 transition hover:border-brand">
              <Link href="/school/" className="block">
                <span className="font-display text-xs tracking-[0.2em] text-brand-ink">TRAINING SKOOL</span>
                <h2 className="mt-2 text-2xl font-bold">教室</h2>
                <p className="mt-3 text-sm text-muted">IP LOCKERS Training Skool，位於萬華的訓練空間。</p>
              </Link>
              <Link href="/school/rental/" className="mt-4 inline-block text-sm text-brand-ink underline">場地租借</Link>
            </div>
          </div>
        </Section>

        {announcements.length > 0 && (
          <Section eyebrow="NEWS" title="最新消息" alt testId="announcements">
            <ul className="space-y-4">
              {announcements.map((a) => (
                <li key={`${a.date}-${a.title.zh}`} className="border-b border-line pb-4">
                  <span className="text-xs text-muted">{a.date}</span>
                  <h3 className="font-bold">{a.title.zh}</h3>
                  <p className="text-sm text-muted">{a.body.zh}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </main>
      <SiteFooter lang="zh" />
    </>
  );
}

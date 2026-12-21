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
        <section className="relative bg-black px-6 py-28 text-center">
          <div className="mx-auto max-w-[1180px]">
            <div className="font-display text-xs tracking-[0.3em] text-red">SINCE 2009 · TAIPEI, TAIWAN</div>
            <h1 className="mt-4 font-display text-5xl md:text-7xl">IP LOCKERS</h1>
            <p className="mx-auto mt-6 max-w-xl text-gray">
              台灣指標性職業街舞團體，與屬於舞者的訓練教室。
            </p>
          </div>
        </section>

        <Section>
          <div className="grid gap-6 md:grid-cols-2">
            <Link href="/team/" className="block rounded border border-gray-line bg-panel p-8 transition hover:border-red">
              <span className="font-display text-xs tracking-[0.2em] text-red">DANCE TEAM</span>
              <h2 className="mt-2 text-2xl font-bold">舞團</h2>
              <p className="mt-3 text-sm text-gray">團隊故事、賽事戰績、FUNKDATION 與合作接洽。</p>
            </Link>
            <div className="rounded border border-gray-line bg-panel p-8 transition hover:border-red">
              <Link href="/school/" className="block">
                <span className="font-display text-xs tracking-[0.2em] text-red">TRAINING SKOOL</span>
                <h2 className="mt-2 text-2xl font-bold">教室</h2>
                <p className="mt-3 text-sm text-gray">IP LOCKERS Training Skool，位於萬華的訓練空間。</p>
              </Link>
              <Link href="/school/rental/" className="mt-4 inline-block text-sm text-red underline">場地租借</Link>
            </div>
          </div>
        </Section>

        {announcements.length > 0 && (
          <Section eyebrow="NEWS" title="最新消息" alt testId="announcements">
            <ul className="space-y-4">
              {announcements.map((a) => (
                <li key={`${a.date}-${a.title.zh}`} className="border-b border-gray-line pb-4">
                  <span className="text-xs text-gray">{a.date}</span>
                  <h3 className="font-bold">{a.title.zh}</h3>
                  <p className="text-sm text-gray">{a.body.zh}</p>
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

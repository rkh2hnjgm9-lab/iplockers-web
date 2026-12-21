import type { ReactNode } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Section from "@/components/Section";
import Prose from "./Prose";

export default function SchoolLayout({
  routeKey, title, lead, children,
}: { routeKey: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <>
      <SiteHeader area="school" lang="zh" routeKey={routeKey} />
      <main>
        <section className="bg-canvas px-6 py-16">
          <div className="mx-auto max-w-[1180px]">
            <div className="font-display text-xs tracking-[0.3em] text-brand-ink">IP LOCKERS TRAINING SKOOL</div>
            <h1 className="mt-4 text-4xl font-bold md:text-5xl">{title || "IP LOCKERS Training Skool"}</h1>
            {lead && <div className="mt-6 max-w-2xl text-muted"><Prose md={lead} /></div>}
          </div>
        </section>
        {children}
      </main>
      <SiteFooter lang="zh" />
    </>
  );
}

export function BodySection({ md, alt }: { md: string; alt?: boolean }) {
  if (!md) return null;
  return (
    <Section alt={alt}>
      <div className="max-w-3xl"><Prose md={md} /></div>
    </Section>
  );
}

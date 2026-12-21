import type { Metadata } from "next";
import Link from "next/link";
import SchoolLayout from "@/components/school/SchoolLayout";
import Section from "@/components/Section";
import { loadSchool } from "@/lib/content/load";
import { routePath } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";
import { isBuilt } from "@/lib/visibility";

export function generateMetadata(): Metadata {
  return pageMetadata("school.workshops", {
    title: "研習講座 | IP LOCKERS Training Skool",
    description: "IP LOCKERS Training Skool 研習講座。",
    lang: "zh",
  });
}

export default function Page() {
  const list = loadSchool().workshops.filter((w) => isBuilt(`school.workshops.${w.slug}`));
  return (
    <SchoolLayout routeKey="school.workshops" title="研習講座">
      <Section>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((w) => (
            <Link key={w.slug} href={routePath(`school.workshops.${w.slug}`, "zh")!}
              className="rounded border border-line bg-panel p-6">
              <h2 className="text-xl font-bold">{w.title}</h2>
              {w.date && <p className="mt-1 text-sm text-brand-ink">{w.date}</p>}
              <p className="mt-2 text-sm text-muted">{w.description}</p>
            </Link>
          ))}
        </div>
      </Section>
    </SchoolLayout>
  );
}

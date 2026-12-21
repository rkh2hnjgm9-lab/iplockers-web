import type { Metadata } from "next";
import Link from "next/link";
import SchoolLayout from "@/components/school/SchoolLayout";
import Section from "@/components/Section";
import { loadSchool } from "@/lib/content/load";
import { routePath } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";
import { isBuilt } from "@/lib/visibility";

export function generateMetadata(): Metadata {
  return pageMetadata("school.dance", {
    title: "舞蹈課程 | IP LOCKERS Training Skool",
    description: "IP LOCKERS Training Skool 舞蹈課程。",
    lang: "zh",
  });
}

export default function Page() {
  const list = loadSchool().dance.filter((d) => isBuilt(`school.dance.${d.slug}`));
  return (
    <SchoolLayout routeKey="school.dance" title="舞蹈課程">
      <Section>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => (
            <Link key={d.slug} href={routePath(`school.dance.${d.slug}`, "zh")!}
              className="rounded border border-gray-line bg-panel p-6">
              <h2 className="text-xl font-bold">{d.title}</h2>
              <p className="mt-2 text-sm text-gray">{d.description}</p>
            </Link>
          ))}
        </div>
      </Section>
    </SchoolLayout>
  );
}

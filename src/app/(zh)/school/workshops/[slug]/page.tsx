import type { Metadata } from "next";
import SchoolContentPage, { metaFor } from "@/components/school/SchoolContentPage";
import Section from "@/components/Section";
import ContactActions from "@/components/school/ContactActions";
import { loadSchool, loadSite } from "@/lib/content/load";
import JsonLd from "@/components/JsonLd";
import { eventLd } from "@/lib/jsonld";
import { isBuilt } from "@/lib/visibility";

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  const slugs = loadSchool().workshops.map((w) => w.slug).filter((s) => isBuilt(`school.workshops.${s}`));
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_placeholder" }];
}

const find = (slug: string) => loadSchool().workshops.find((w) => w.slug === slug);
const stub = { slug: "_placeholder", title: "", description: "", body: "" };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = find(slug);
  return p ? metaFor(`school.workshops.${slug}`, p) : metaFor("school.workshops", stub);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = find(slug);
  return (
    <SchoolContentPage
      routeKey={p ? `school.workshops.${slug}` : "school"}
      page={p ?? stub}
      extra={
        p ? (
          <>
            <JsonLd data={eventLd(p, loadSite())} />
            <Section alt><ContactActions /></Section>
          </>
        ) : null
      }
    />
  );
}

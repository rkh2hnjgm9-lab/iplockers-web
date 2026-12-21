import type { Metadata } from "next";
import SchoolContentPage, { metaFor } from "@/components/school/SchoolContentPage";
import { loadSchool } from "@/lib/content/load";
import { isBuilt } from "@/lib/visibility";

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  const slugs = loadSchool().dance.map((d) => d.slug).filter((s) => isBuilt(`school.dance.${s}`));
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_placeholder" }];
}

const find = (slug: string) => loadSchool().dance.find((d) => d.slug === slug);
const stub = { slug: "_placeholder", title: "", description: "", body: "" };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = find(slug);
  return p ? metaFor(`school.dance.${slug}`, p) : metaFor("school.dance", stub);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = find(slug);
  return <SchoolContentPage routeKey={p ? `school.dance.${slug}` : "school"} page={p ?? stub} />;
}

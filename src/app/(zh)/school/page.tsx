import type { Metadata } from "next";
import SchoolLayout from "@/components/school/SchoolLayout";
import SchoolBlocks from "@/components/school/SchoolBlocks";
import { loadSchool, loadSite } from "@/lib/content/load";
import JsonLd from "@/components/JsonLd";
import { localBusinessLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { isBuilt } from "@/lib/visibility";

export function generateMetadata(): Metadata {
  return pageMetadata("school", {
    title: "IP LOCKERS Training Skool",
    description: "IP LOCKERS Training Skool 位於台北市萬華區柳州街，提供場地租借與交通資訊。",
    lang: "zh",
  });
}

const FIXED = [
  "school.dance", "school.training", "school.workshops", "school.coaches",
  "school.faq", "school.rental", "school.location",
];

export default function Page() {
  const school = loadSchool();
  const visibility: Record<string, boolean> = {};
  for (const k of FIXED) visibility[k] = isBuilt(k);
  const dance = school.dance.filter((d) => isBuilt(`school.dance.${d.slug}`));
  const workshops = school.workshops.filter((w) => isBuilt(`school.workshops.${w.slug}`));
  for (const d of dance) visibility[`school.dance.${d.slug}`] = true;
  for (const w of workshops) visibility[`school.workshops.${w.slug}`] = true;
  // a group with no built children is not shown
  if (visibility["school.dance"] && dance.length === 0) visibility["school.dance"] = false;
  if (visibility["school.workshops"] && workshops.length === 0) visibility["school.workshops"] = false;
  return (
    <SchoolLayout routeKey="school" title="IP LOCKERS Training Skool">
      <JsonLd data={localBusinessLd(loadSite())} />
      <SchoolBlocks visibility={visibility} dance={dance} workshops={workshops} />
    </SchoolLayout>
  );
}

import type { Metadata } from "next";
import TeamPage, { teamMeta } from "@/components/team/TeamPage";
import JsonLd from "@/components/JsonLd";
import { danceGroupLd } from "@/lib/jsonld";
import { loadSite } from "@/lib/content/load";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata("team", teamMeta("home", "zh"));
}

export default function Page() {
  return (
    <>
      <JsonLd data={danceGroupLd(loadSite(), "zh")} />
      <TeamPage pageKey="home" lang="zh" />
    </>
  );
}

import type { Metadata } from "next";
import TeamPage, { teamMeta } from "@/components/team/TeamPage";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata("team.highlights", teamMeta("highlights", "zh"));
}

export default function Page() {
  return <TeamPage pageKey="highlights" lang="zh" />;
}

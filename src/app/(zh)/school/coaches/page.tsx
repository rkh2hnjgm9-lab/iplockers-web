import type { Metadata } from "next";
import SchoolLayout from "@/components/school/SchoolLayout";
import CoachList from "@/components/school/CoachList";
import Section from "@/components/Section";
import { loadSchool } from "@/lib/content/load";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata("school.coaches", {
    title: "師資 | IP LOCKERS Training Skool",
    description: "IP LOCKERS Training Skool 教練陣容。",
    lang: "zh",
  });
}

export default function Page() {
  return (
    <SchoolLayout routeKey="school.coaches" title="師資">
      <Section><CoachList coaches={loadSchool().coaches} /></Section>
    </SchoolLayout>
  );
}

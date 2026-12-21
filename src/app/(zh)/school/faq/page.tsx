import type { Metadata } from "next";
import SchoolLayout from "@/components/school/SchoolLayout";
import FaqList from "@/components/school/FaqList";
import Section from "@/components/Section";
import { loadSchool } from "@/lib/content/load";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata("school.faq", {
    title: "常見問題 | IP LOCKERS Training Skool",
    description: "IP LOCKERS Training Skool 常見問題。",
    lang: "zh",
  });
}

export default function Page() {
  return (
    <SchoolLayout routeKey="school.faq" title="常見問題">
      <Section><FaqList items={loadSchool().faq} /></Section>
    </SchoolLayout>
  );
}

import type { Metadata } from "next";
import SchoolContentPage, { metaFor } from "@/components/school/SchoolContentPage";
import { loadSchool } from "@/lib/content/load";

const page = () => loadSchool().training.group;

export function generateMetadata(): Metadata {
  return metaFor("school.training.group", page());
}

export default function Page() {
  return <SchoolContentPage routeKey="school.training.group" page={page()} />;
}

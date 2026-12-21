import type { Metadata } from "next";
import SchoolContentPage, { metaFor } from "@/components/school/SchoolContentPage";
import { loadSchool } from "@/lib/content/load";

const page = () => loadSchool().training.overview;

export function generateMetadata(): Metadata {
  return metaFor("school.training", page());
}

export default function Page() {
  return <SchoolContentPage routeKey="school.training" page={page()} />;
}

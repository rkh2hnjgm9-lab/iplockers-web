import type { Metadata } from "next";
import SchoolContentPage, { metaFor } from "@/components/school/SchoolContentPage";
import { loadSchool } from "@/lib/content/load";

const page = () => loadSchool().training.private;

export function generateMetadata(): Metadata {
  return metaFor("school.training.private", page());
}

export default function Page() {
  return <SchoolContentPage routeKey="school.training.private" page={page()} />;
}

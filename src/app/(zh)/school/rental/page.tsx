import type { Metadata } from "next";
import SchoolContentPage, { metaFor } from "@/components/school/SchoolContentPage";
import Section from "@/components/Section";
import ContactActions from "@/components/school/ContactActions";
import { loadSchool, loadSite } from "@/lib/content/load";
import JsonLd from "@/components/JsonLd";
import { localBusinessLd } from "@/lib/jsonld";

export function generateMetadata(): Metadata {
  return metaFor("school.rental", loadSchool().rental);
}

export default function Page() {
  return (
    <SchoolContentPage
      routeKey="school.rental"
      page={loadSchool().rental}
      extra={
        <>
          <JsonLd data={localBusinessLd(loadSite())} />
          <Section alt><ContactActions /></Section>
        </>
      }
    />
  );
}

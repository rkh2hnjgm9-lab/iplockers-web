import type { Metadata } from "next";
import SchoolContentPage, {
  metaFor,
} from "@/components/school/SchoolContentPage";
import Section from "@/components/Section";
import MapEmbed from "@/components/school/MapEmbed";
import { loadSchool, loadSite } from "@/lib/content/load";
import JsonLd from "@/components/JsonLd";
import { localBusinessLd } from "@/lib/jsonld";

export function generateMetadata(): Metadata {
  return metaFor("school.location", loadSchool().location);
}

export default function Page() {
  return (
    <SchoolContentPage
      routeKey="school.location"
      page={loadSchool().location}
      extra={
        <>
          <JsonLd data={localBusinessLd(loadSite())} />
          <Section alt eyebrow="ADDRESS" title={loadSite().address.zh}>
            <MapEmbed />
          </Section>
        </>
      }
    />
  );
}

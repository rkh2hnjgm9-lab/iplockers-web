import type { ReactNode } from "react";
import type { Metadata } from "next";
import { plainText } from "@/lib/content/sections";
import type { SchoolPage } from "@/lib/content/schemas";
import { pageMetadata } from "@/lib/seo";
import SchoolLayout, { BodySection } from "./SchoolLayout";

export function metaFor(key: string, p: SchoolPage): Metadata {
  return pageMetadata(key, {
    title: p.title ? `${p.title} | IP LOCKERS Training Skool` : "IP LOCKERS Training Skool",
    description: p.description || plainText(p.body).slice(0, 160) || "IP LOCKERS Training Skool",
    lang: "zh",
    image: p.image,
  });
}

export default function SchoolContentPage({
  routeKey, page, extra,
}: { routeKey: string; page: SchoolPage; extra?: ReactNode }) {
  return (
    <SchoolLayout routeKey={routeKey} title={page.title} lead={page.description}>
      <BodySection md={page.body} />
      {extra}
    </SchoolLayout>
  );
}

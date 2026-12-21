import type { Metadata } from "next";
import RootHtml from "../root-html";

export const metadata: Metadata = {
  title: "IP LOCKERS",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <RootHtml lang="zh-Hant">{children}</RootHtml>;
}

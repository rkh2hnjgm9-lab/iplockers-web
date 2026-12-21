import { renderMarkdown } from "@/lib/content/markdown";

export default function Prose({ md }: { md: string }) {
  if (!md) return null;
  return <div className="prose-dark" dangerouslySetInnerHTML={{ __html: renderMarkdown(md) }} />;
}

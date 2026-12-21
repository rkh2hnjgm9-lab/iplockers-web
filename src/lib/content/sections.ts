/**
 * Splits a team page markdown file into a hero + sections.
 *   # Title | EYEBROW            -> hero (text before first ## is the lead)
 *   ## Title | EYEBROW {id}      -> section; `{id}` asks the page to inject a component
 */
export type PageSection = { title: string; eyebrow?: string; id?: string; body: string };
export type ParsedPage = { title: string; eyebrow?: string; lead: string; sections: PageSection[] };

function head(raw: string): { title: string; eyebrow?: string; id?: string } {
  let text = raw.trim();
  let id: string | undefined;
  const m = /\s*\{([a-z0-9-]+)\}\s*$/.exec(text);
  if (m) {
    id = m[1];
    text = text.slice(0, m.index).trim();
  }
  const i = text.lastIndexOf(" | ");
  if (i >= 0) return { title: text.slice(0, i).trim(), eyebrow: text.slice(i + 3).trim(), id };
  return { title: text, id };
}

export function parsePage(md: string): ParsedPage {
  const lines = md.split(/\r?\n/);
  const page: ParsedPage = { title: "", lead: "", sections: [] };
  let cur: { h: ReturnType<typeof head>; buf: string[] } | null = null;
  const lead: string[] = [];
  const flush = () => {
    if (cur) page.sections.push({ ...cur.h, body: cur.buf.join("\n").trim() });
    cur = null;
  };
  let fence = false;
  for (const line of lines) {
    if (/^```/.test(line)) fence = !fence;
    const h1 = !fence && /^# (.*)$/.exec(line);
    const h2 = !fence && /^## (.*)$/.exec(line);
    if (h1 && !cur && !page.title) {
      const h = head(h1[1]);
      page.title = h.title;
      page.eyebrow = h.eyebrow;
    } else if (h2 || (line.trim() === "##" && !fence)) {
      flush();
      cur = { h: head(h2 ? h2[1] : ""), buf: [] };
    } else if (cur) cur.buf.push(line);
    else lead.push(line);
  }
  flush();
  page.lead = lead.join("\n").trim();
  return page;
}

/** "- a | b" list lines -> [a, b] pairs (for stat bars). */
export function parsePairs(body: string): [string, string][] {
  return body
    .split("\n")
    .map((l) => /^\s*[-*]\s+(.*?)\s*\|\s*(.*)$/.exec(l))
    .filter((m): m is RegExpExecArray => !!m)
    .map((m) => [m[1], m[2]]);
}

/** Plain text of markdown, for meta descriptions. */
export function plainText(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

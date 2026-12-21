import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { classify } from "../content/keys";
import { isHiddenKey, resolveVisibility } from "../content/visibility-file";

export type CheckOpts = {
  /** route table; default allRoutes() */
  routes?: import("../routes").RouteEntry[];
  contentDir?: string;
  draftsDir?: string | undefined;
  publicDir?: string;
  /** TODO( is an error (true) or warning (false); default: CI or CF_PAGES set */
  strictTodo?: boolean;
};

export type ContentFile = { rel: string; key: string; kind: string; text: string };

function walk(root: string, base = ""): string[] {
  if (!existsSync(root)) return [];
  const out: string[] = [];
  for (const n of readdirSync(path.join(root, base))) {
    if (n.startsWith(".")) continue;
    const rel = base ? `${base}/${n}` : n;
    if (statSync(path.join(root, rel)).isDirectory()) out.push(...walk(root, rel));
    else out.push(rel);
  }
  return out;
}

export function resolveContentRoots(opts: CheckOpts = {}): { contentDir: string; draftsDir?: string } {
  return {
    contentDir: opts.contentDir ?? path.resolve(process.cwd(), "content"),
    draftsDir: "draftsDir" in opts ? opts.draftsDir : process.env.DRAFTS_DIR || undefined,
  };
}

/** Every classified content file from the repo content dir and the drafts overlay. */
export function scanContent(opts: CheckOpts = {}): ContentFile[] {
  const { contentDir, draftsDir } = resolveContentRoots(opts);
  const files: ContentFile[] = [];
  for (const root of [draftsDir, contentDir]) {
    if (!root) continue;
    for (const rel of walk(root)) {
      const c = classify(rel);
      if (!c) continue;
      files.push({ rel, key: c.key, kind: c.kind, text: readFileSync(path.join(root, rel), "utf8") });
    }
  }
  return files;
}

export const isPublicKey = (vis: Record<string, string>, key: string) =>
  resolveVisibility(vis as never, key) === "public";

function collectTitles(v: unknown, out: string[]): void {
  if (Array.isArray(v)) return v.forEach((x) => collectTitles(x, out));
  if (v && typeof v === "object") {
    for (const [k, val] of Object.entries(v)) {
      if (k === "title") {
        if (typeof val === "string") out.push(val);
        else if (val && typeof val === "object") for (const s of Object.values(val)) if (typeof s === "string") out.push(s);
      } else collectTitles(val, out);
    }
  }
}

/** Titles of content belonging to hidden keys (must never reach out/). */
export function hiddenTitles(vis: Record<string, string>, files: ContentFile[]): string[] {
  const titles = new Set<string>();
  for (const f of files) {
    if (!isHiddenKey(vis, f.key)) continue;
    const found: string[] = [];
    try {
      if (f.kind === "schoolPage" || f.kind === "workshop") {
        const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(f.text);
        if (m) collectTitles(parse(m[1]), found);
      } else if (f.kind === "teamPage") {
        const h = /^#\s+(.+)$/m.exec(f.text);
        if (h) found.push(h[1].trim());
      } else if (f.kind !== "coaches" && f.kind !== "faq") {
        collectTitles(parse(f.text), found);
      }
    } catch {
      /* validate reports malformed content */
    }
    for (const t of found) if (t.trim().length >= 2) titles.add(t.trim());
  }
  return [...titles];
}


/** Text of every non-hidden content file plus site.yaml: vocabulary hidden titles may legitimately share. */
export function publicText(vis: Record<string, string>, files: ContentFile[], contentDir: string): string {
  const parts = files.filter((f) => !isHiddenKey(vis, f.key)).map((f) => f.text);
  const site = path.join(contentDir, "site.yaml");
  if (existsSync(site)) parts.push(readFileSync(site, "utf8"));
  return parts.join("\n");
}

const CJK = /[\u3400-\u9fff]/g;
/** Plain prose lines render verbatim in HTML; skip anything with markdown/HTML syntax. */
const PLAIN = /^[^\[\]*_`|<>\\{}]+$/;

/** Longest 1-3 distinctive plain lines (>= 12 CJK chars) of a hidden file's body. */
function fingerprints(f: ContentFile): string[] {
  let body = f.text;
  if (f.kind === "schoolPage" || f.kind === "workshop") body = body.replace(/^---\r?\n[\s\S]*?\r?\n---/, "");
  return body
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:#+|[-+*>]|\d+\.)\s*/, "").replace(/^[a-z]+:\s+/i, "").trim())
    .filter((l) => (l.match(CJK) ?? []).length >= 12 && PLAIN.test(l))
    .sort((a, b) => b.length - a.length)
    .slice(0, 3);
}

/**
 * Strings that must never reach out/: hidden page titles and body fingerprints,
 * minus anything that also occurs in public content (generic words like 體能訓練 legitimately recur).
 * NOTE: this guard only protects local builds with a DRAFTS_DIR overlay; CI/Cloudflare builds have no
 * drafts, and their deploy gate is check (a) + prune + validate's "草稿不可放進 repo" rule.
 */
export function hiddenNeedles(vis: Record<string, string>, files: ContentFile[], pub: string): string[] {
  const out = new Set<string>(hiddenTitles(vis, files));
  for (const f of files) if (isHiddenKey(vis, f.key)) for (const l of fingerprints(f)) out.add(l);
  return [...out].filter((n) => !pub.includes(n));
}

const BINARY = /\.(png|jpe?g|webp|gif|avif|ico|svg|woff2?|ttf|otf|eot|mp4|webm|mp3|pdf)$/i;
export const isBinaryPath = (rel: string) => BINARY.test(rel);

/** True when `text` references out-relative path `rel` on a path boundary (/rel, "rel, ' rel, : rel). */
export function referencesPath(text: string, rel: string): boolean {
  let i = text.indexOf(rel);
  while (i >= 0) {
    const prev = i === 0 ? "" : text[i - 1];
    const next = text[i + rel.length] ?? "";
    if (!/[A-Za-z0-9_.-]/.test(prev) && !/[A-Za-z0-9_-]/.test(next)) return true;
    i = text.indexOf(rel, i + 1);
  }
  return false;
}

const IMG = /\.(png|jpe?g|webp|gif|svg|avif)$/i;

/** Images in out/ whose every content reference belongs to a hidden key (rel paths under out/). */
export function hiddenOnlyImages(outDir: string, vis: Record<string, string>, files: ContentFile[]): string[] {
  const res: string[] = [];
  for (const rel of walk(outDir)) {
    if (rel.startsWith("_next/") || !IMG.test(rel)) continue;
    const refs = files.filter((f) => referencesPath(f.text, rel));
    if (refs.length > 0 && refs.every((f) => isHiddenKey(vis, f.key))) res.push(rel);
  }
  return res;
}

export { walk };

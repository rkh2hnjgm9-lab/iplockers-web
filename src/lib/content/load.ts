import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import type { ZodIssue, ZodTypeAny } from "zod";
import { classify, REQUIRED, type Kind } from "./keys";
import {
  achievementSchema, announcementSchema, coachSchema, faqSchema, funkdationSchema,
  milestoneSchema, schoolPageMetaSchema, siteSchema, videoSchema, workshopMetaSchema,
  TEAM_PAGE_KEYS,
  type Achievement, type Announcement, type BilingualMarkdown, type Coach, type FaqItem,
  type Funkdation, type Milestone, type SchoolPage, type Site, type TeamPageKey, type Video,
  type Workshop,
} from "./schemas";
import { isHiddenKey, isKnownKey, loadVisibility } from "./visibility-file";

export type { Bilingual } from "./schemas";

export type Opts = { draftsDir?: string; publicDir?: string };

const defaultContentDir = () => path.resolve(process.cwd(), "content");
const defaultPublicDir = () => path.resolve(process.cwd(), "public");
const envDrafts = () => process.env.DRAFTS_DIR || undefined;

/* ---------- file layering (drafts overlay repo) ---------- */

type Src = { root: string; drafts: boolean };
const sources = (dir: string, draftsDir?: string): Src[] => [
  ...(draftsDir ? [{ root: draftsDir, drafts: true }] : []),
  { root: dir, drafts: false },
];

function readRel(srcs: Src[], rel: string): string | undefined {
  for (const s of srcs) {
    const p = path.join(s.root, rel);
    if (existsSync(p) && statSync(p).isFile()) return readFileSync(p, "utf8");
  }
  return undefined;
}

function listDir(srcs: Src[], rel: string): string[] {
  const names = new Set<string>();
  for (const s of srcs) {
    const p = path.join(s.root, rel);
    if (existsSync(p) && statSync(p).isDirectory()) {
      for (const n of readdirSync(p)) if (!n.startsWith(".")) names.add(n);
    }
  }
  return [...names].sort();
}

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

/* ---------- parsing + error messages ---------- */

function issueText(i: ZodIssue): string {
  const p = i.path.join(".");
  const pre = p ? `${p} ` : "";
  if (i.code === "invalid_type" && i.received === "undefined") return `${pre}缺少`;
  if (i.code === "unrecognized_keys") return `${pre}未知欄位 ${i.keys.join(",")}`;
  if (i.code === "too_small" && i.type === "string") return `${pre}不可為空`;
  if (i.code === "too_small" && i.type === "array") return `${pre}至少需要一筆`;
  return `${pre}格式錯誤 (${i.message})`;
}

const label = (file: string, idx?: number) => (idx ? `${file} 第 ${idx} 筆: ` : `${file}: `);

function imageErrors(raw: unknown, publicDir: string): string[] {
  const img = (raw as { image?: unknown } | null)?.image;
  if (typeof img !== "string" || img === "") return [];
  if (img.startsWith("/") || img.includes("..") || !existsSync(path.join(publicDir, img))) {
    return [`圖片不存在 ${img}`];
  }
  return [];
}

type Parsed<T> = { data?: T; errors: string[] };

function parseItem<T>(schema: ZodTypeAny, raw: unknown, pre: string, publicDir: string): Parsed<T> {
  const errors = imageErrors(raw, publicDir).map((e) => pre + e);
  const r = schema.safeParse(raw);
  if (!r.success) errors.push(...r.error.issues.map((i) => pre + issueText(i)));
  return { data: r.success ? (r.data as T) : undefined, errors };
}

function yamlOf(text: string, file: string): { value?: unknown; errors: string[] } {
  try {
    return { value: parse(text), errors: [] };
  } catch (e) {
    return { errors: [`${file}: YAML 解析失敗 (${(e as Error).message.split("\n")[0]})`] };
  }
}

function parseList<T>(file: string, text: string, schema: ZodTypeAny, publicDir: string): Parsed<T[]> {
  const y = yamlOf(text, file);
  if (y.errors.length) return { errors: y.errors };
  const value = y.value ?? [];
  if (!Array.isArray(value)) return { errors: [`${file}: 需為清單`] };
  const errors: string[] = [];
  const data: T[] = [];
  value.forEach((raw, i) => {
    const r = parseItem<T>(schema, raw, label(file, i + 1), publicDir);
    errors.push(...r.errors);
    if (r.data !== undefined) data.push(r.data);
  });
  return { data: errors.length ? undefined : data, errors };
}

function parseFrontmatter(rel: string, text: string): { meta?: unknown; body: string; errors: string[] } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { body: text, errors: [`${rel}: 缺少 frontmatter`] };
  const y = yamlOf(m[1], rel);
  return { meta: y.value, body: m[2].trim(), errors: y.errors };
}

function parseSchoolPage(rel: string, text: string, kind: Kind, publicDir: string): Parsed<SchoolPage | Workshop> {
  const fm = parseFrontmatter(rel, text);
  if (fm.errors.length) return { errors: fm.errors };
  const slug = path.basename(rel, ".md");
  const r = parseItem<Record<string, unknown>>(
    kind === "workshop" ? workshopMetaSchema : schoolPageMetaSchema, fm.meta ?? {}, label(rel), publicDir,
  );
  const errors = [...r.errors];
  if (!fm.body) errors.push(`${rel}: 內文為空`);
  if (errors.length) return { errors };
  return { data: { slug, ...(r.data as object), body: fm.body } as SchoolPage, errors };
}

function parseOne(rel: string, kind: Kind, text: string, publicDir: string): Parsed<unknown> {
  const file = path.basename(rel);
  switch (kind) {
    case "videos": return parseList<Video>(file, text, videoSchema, publicDir);
    case "milestones": return parseList<Milestone>(file, text, milestoneSchema, publicDir);
    case "achievements": return parseList<Achievement>(file, text, achievementSchema, publicDir);
    case "announcements": return parseList<Announcement>(file, text, announcementSchema, publicDir);
    case "coaches": return parseList<Coach>(file, text, coachSchema, publicDir);
    case "faq": return parseList<FaqItem>(file, text, faqSchema, publicDir);
    case "funkdation": {
      const y = yamlOf(text, file);
      if (y.errors.length) return { errors: y.errors };
      return parseItem<Funkdation>(funkdationSchema, y.value ?? {}, label(file), publicDir);
    }
    case "teamPage":
      return text.trim() ? { data: text.trim(), errors: [] } : { errors: [`${rel}: 內文為空`] };
    case "schoolPage":
    case "workshop":
      return parseSchoolPage(rel, text, kind, publicDir);
  }
}

/* ---------- validateContent ---------- */

export function validateContent(dir: string, opts: Opts = {}): string[] {
  const errors: string[] = [];
  const publicDir = opts.publicDir ?? defaultPublicDir();
  const srcs = sources(dir, opts.draftsDir);

  // visibility + site
  let vis: Record<string, string> = {};
  try {
    vis = loadVisibility(dir);
  } catch (e) {
    errors.push(`visibility.yaml: 無法讀取或格式錯誤 (${(e as Error).message.split("\n")[0]})`);
  }
  for (const k of Object.keys(vis)) if (!isKnownKey(k)) errors.push(`visibility.yaml: 未知的 key ${k}`);
  const siteText = readRel([{ root: dir, drafts: false }], "site.yaml");
  if (siteText === undefined) errors.push("缺少內容: site.yaml");
  else {
    const y = yamlOf(siteText, "site.yaml");
    errors.push(...y.errors);
    if (!y.errors.length) {
      const r = siteSchema.safeParse(y.value);
      if (!r.success) errors.push(...r.error.issues.map((i) => `site.yaml: ${issueText(i)}`));
    }
  }

  // enumerate files
  const fromDrafts = new Set<string>();
  const all = new Set<string>();
  for (const s of srcs) {
    for (const rel of walk(s.root)) {
      if (!s.drafts && (rel === "site.yaml" || rel === "visibility.yaml")) continue;
      if (s.drafts && (rel === "site.yaml" || rel === "visibility.yaml")) continue;
      if (s.drafts) fromDrafts.add(rel);
      all.add(rel);
    }
  }
  const repoFiles = new Set(walk(dir));

  for (const rel of [...all].sort()) {
    const c = classify(rel);
    if (!c) {
      errors.push(`未知內容檔: ${rel}`);
      continue;
    }
    if (repoFiles.has(rel) && isHiddenKey(vis, c.key)) errors.push(`草稿不可放進 repo: ${rel}`);
    const text = readRel(srcs, rel);
    if (text === undefined) continue;
    const r = parseOne(rel, c.kind, text, publicDir);
    errors.push(...r.errors);
  }

  // required content for non-hidden keys
  const missing = new Set<string>();
  for (const [key, files] of Object.entries(REQUIRED)) {
    if (isHiddenKey(vis, key)) continue;
    if (files.some((f) => !all.has(f))) missing.add(key);
  }
  for (const key of [...missing].sort()) errors.push(`缺少內容: ${key}`);

  // non-hidden lists must be non-empty
  for (const [rel, key] of [
    ["team/videos.yaml", "team.highlights"], ["team/milestones.yaml", "team.highlights"],
    ["team/achievements.yaml", "team.highlights"], ["school/coaches.yaml", "school.coaches"],
    ["school/faq.yaml", "school.faq"],
  ]) {
    const text = readRel(srcs, rel);
    if (text === undefined || isHiddenKey(vis, key)) continue;
    const y = yamlOf(text, rel);
    if (!y.errors.length && (!Array.isArray(y.value) || y.value.length === 0)) {
      errors.push(`${path.basename(rel)}: 至少需要一筆`);
    }
  }
  return errors;
}

/* ---------- loaders ---------- */

function ctx(opts: Opts = {}) {
  const dir = defaultContentDir();
  const draftsDir = opts.draftsDir ?? envDrafts();
  return {
    srcs: sources(dir, draftsDir),
    vis: loadVisibility(dir) as Record<string, string>,
    publicDir: opts.publicDir ?? defaultPublicDir(),
  };
}
type Ctx = ReturnType<typeof ctx>;

function must<T>(r: Parsed<T>, rel: string): T {
  if (r.errors.length || r.data === undefined) throw new Error(`內容錯誤 ${rel}:\n${r.errors.join("\n")}`);
  return r.data;
}

/** Load a file, or return the stub when absent and its key is hidden. */
function loadFile<T>(c: Ctx, rel: string, stub: T): T {
  const k = classify(rel)!;
  const text = readRel(c.srcs, rel);
  if (text === undefined) {
    if (isHiddenKey(c.vis, k.key)) return stub;
    throw new Error(`缺少內容: ${k.key} (${rel})`);
  }
  return must(parseOne(rel, k.kind, text, c.publicDir) as Parsed<T>, rel);
}

export function loadSite(): Site {
  const text = readRel([{ root: defaultContentDir(), drafts: false }], "site.yaml");
  if (text === undefined) throw new Error("缺少內容: site.yaml");
  return siteSchema.parse(parse(text));
}

export function loadTeam(opts?: Opts) {
  const c = ctx(opts);
  const pages = {} as Record<TeamPageKey, BilingualMarkdown>;
  for (const k of TEAM_PAGE_KEYS) {
    pages[k] = {
      zh: loadFile(c, `team/pages/${k}.zh.md`, ""),
      en: loadFile(c, `team/pages/${k}.en.md`, ""),
    };
  }
  return {
    videos: loadFile<Video[]>(c, "team/videos.yaml", []),
    milestones: loadFile<Milestone[]>(c, "team/milestones.yaml", []),
    achievements: loadFile<Achievement[]>(c, "team/achievements.yaml", []),
    announcements: loadAnnouncements(c),
    funkdation: loadFile<Funkdation>(c, "team/funkdation.yaml", {
      title: { zh: "", en: "" }, description: { zh: "", en: "" },
    }),
    pages,
  };
}

function loadAnnouncements(c: Ctx): Announcement[] {
  // optional even when public: absent file = no announcements
  return readRel(c.srcs, "team/announcements.yaml") === undefined
    ? []
    : loadFile<Announcement[]>(c, "team/announcements.yaml", []);
}

const emptyPage = (slug: string): SchoolPage => ({ slug, title: "", description: "", body: "" });

function loadDir<T extends SchoolPage>(c: Ctx, dirRel: string): T[] {
  return listDir(c.srcs, dirRel)
    .filter((n) => n.endsWith(".md"))
    .map((n) => loadFile<T>(c, `${dirRel}/${n}`, emptyPage(n.slice(0, -3)) as T));
}

export function loadSchool(opts?: Opts) {
  const c = ctx(opts);
  const tr = (k: "overview" | "group" | "private") => loadFile(c, `school/training/${k}.md`, emptyPage(k));
  return {
    dance: loadDir<SchoolPage>(c, "school/dance"),
    training: { overview: tr("overview"), group: tr("group"), private: tr("private") },
    workshops: loadDir<Workshop>(c, "school/workshops"),
    rental: loadFile(c, "school/rental.md", emptyPage("rental")),
    location: loadFile(c, "school/location.md", emptyPage("location")),
    coaches: loadFile<Coach[]>(c, "school/coaches.yaml", []),
    faq: loadFile<FaqItem[]>(c, "school/faq.yaml", []),
  };
}

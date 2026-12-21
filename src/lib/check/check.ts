import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { allRoutes, type RouteEntry } from "../routes";
import { resolveVisibility } from "../content/visibility-file";
import { BASE_URL } from "../seo";
import type { VisibilityMap } from "../visibility";
import { hiddenNeedles, hiddenOnlyImages, isBinaryPath, isPublicKey, publicText, resolveContentRoots, scanContent, walk, type CheckOpts } from "./content-scan";

export const MAX_IMAGE_BYTES = 700 * 1024;
const IMG = /\.(png|jpe?g|webp|gif|svg|avif)$/i;

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");

/** URL path ("/a/b/") -> candidate html file under outDir. */
const htmlOf = (outDir: string, urlPath: string) => path.join(outDir, urlPath, "index.html");

/** Resolve an internal href/src (already stripped of #/?) to an existing file, or undefined if broken. */
function linkExists(outDir: string, target: string): boolean {
  const p = path.join(outDir, target);
  if (target.endsWith("/")) return existsSync(path.join(p, "index.html"));
  if (existsSync(p) && statSync(p).isFile()) return true;
  return existsSync(path.join(p, "index.html")) || existsSync(p + ".html");
}

function pageUrlOf(outDir: string, file: string): string {
  const rel = path.relative(outDir, file).split(path.sep).join("/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"index.html".length);
  return "/" + rel;
}

export type CheckResult = { errors: string[]; warnings: string[] };

export function checkBuildDetailed(outDir: string, visibility: VisibilityMap, opts: CheckOpts = {}): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const routes: RouteEntry[] = opts.routes ?? allRoutes();
  const level = (key: string) => resolveVisibility(visibility, key);
  const pathsOf = (r: RouteEntry) => [r.zh, ...(r.en ? [r.en] : [])];
  for (const r of routes) if (level(r.key) === undefined) errors.push(`visibility 未列出: ${r.key}`);

  const outFiles = walk(outDir);
  const htmlFiles = outFiles.filter((f) => f.endsWith(".html")).map((f) => path.join(outDir, f));
  const read = (f: string) => readFileSync(f, "utf8");

  // (a) hidden routes must not be output
  for (const r of routes) {
    if (level(r.key) !== "hidden") continue;
    for (const p of pathsOf(r)) {
      if (p === "/") continue;
      const dir = path.join(outDir, p);
      const hasOwn = existsSync(dir) && walk(dir).some((f) => !f.includes("/"));
      if (hasOwn) errors.push(`hidden 頁面被輸出: ${p}`);
    }
  }

  // (b) sitemap == all public routes
  const smPath = path.join(outDir, "sitemap.xml");
  if (!existsSync(smPath)) errors.push("缺少 sitemap.xml");
  else {
    const got = new Set([...read(smPath).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));
    const want = new Set<string>();
    for (const r of routes) if (level(r.key) === "public") for (const p of pathsOf(r)) want.add(BASE_URL + p);
    for (const u of [...got].sort()) if (!want.has(u)) errors.push(`sitemap 不應包含: ${u.replace(BASE_URL, "")}`);
    for (const u of [...want].sort()) if (!got.has(u)) errors.push(`sitemap 缺少: ${u.replace(BASE_URL, "")}`);
  }

  // (c) noindex pages carry robots meta
  for (const r of routes) {
    if (level(r.key) !== "noindex") continue;
    for (const p of pathsOf(r)) {
      const f = htmlOf(outDir, p);
      if (!existsSync(f)) errors.push(`noindex 頁面缺少輸出: ${p}`);
      else if (!/<meta name="robots" content="noindex/.test(read(f))) errors.push(`noindex 頁面缺少 robots meta: ${p}`);
    }
  }

  // (d) internal links / images, (g) hreflang
  const attrRe = /<(?:a|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g;
  for (const f of htmlFiles) {
    const html = read(f);
    const pageUrl = pageUrlOf(outDir, f);
    const seen = new Set<string>();
    for (const m of html.matchAll(attrRe)) {
      const raw = decode(m[1]).trim();
      if (!raw || raw.startsWith("#") || /^(mailto:|tel:|data:|javascript:|https?:|\/\/)/i.test(raw)) continue;
      const clean = raw.split("#")[0].split("?")[0];
      if (!clean) continue;
      const abs = clean.startsWith("/") ? clean : path.posix.join(pageUrl.endsWith("/") ? pageUrl : path.posix.dirname(pageUrl) + "/", clean) + (clean.endsWith("/") ? "/" : "");
      if (seen.has(abs)) continue;
      seen.add(abs);
      if (!linkExists(outDir, abs)) errors.push(`內部連結失效: ${pageUrl} → ${raw}`);
    }
    const alts = [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)].map((m) => m[2]);
    const self = BASE_URL + pageUrl;
    if (alts.length) {
      for (const u of alts) {
        if (u === self) continue;
        const target = u.startsWith(BASE_URL) ? u.slice(BASE_URL.length) : undefined;
        const tf = target === undefined ? undefined : htmlOf(outDir, target);
        if (!tf || !existsSync(tf)) errors.push(`hreflang 對應頁不存在: ${pageUrl} → ${u}`);
        else if (!new RegExp(`hrefLang="[^"]+" href="${self.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "i").test(read(tf)))
          errors.push(`hreflang 未回指: ${target} 未指回 ${pageUrl}`);
      }
    }
  }

  // (f) image size
  for (const rel of outFiles) {
    if (IMG.test(rel) && statSync(path.join(outDir, rel)).size > MAX_IMAGE_BYTES) {
      errors.push(`圖片超過 700KB: ${rel}`);
    }
  }

  // (h) tax id strings on public pages
  for (const r of routes) {
    if (level(r.key) !== "public") continue;
    for (const p of pathsOf(r)) {
      const f = htmlOf(outDir, p);
      if (!existsSync(f)) continue;
      const html = read(f);
      for (const s of ["統一編號", "Tax ID"]) if (html.includes(s)) errors.push(`public 頁面含「${s}」: ${p}`);
    }
  }

  // content-derived checks: (e) (i) (j)
  const files = scanContent(opts);
  for (const rel of hiddenOnlyImages(outDir, visibility, files)) errors.push(`只被 hidden 頁引用的圖片仍在輸出: ${rel}`);

  // (i) hidden titles / body fingerprints (minus public vocabulary) must not appear anywhere in out/.
  // Only guards local drafts-overlay builds; the CI deploy gate is (a) + prune + validate's draft-in-repo rule.
  const needles = hiddenNeedles(visibility, files, publicText(visibility, files, resolveContentRoots(opts).contentDir));
  if (needles.length) {
    for (const rel of outFiles) {
      if (isBinaryPath(rel)) continue;
      const text = readFileSync(path.join(outDir, rel), "utf8");
      for (const t of needles) if (text.includes(t)) errors.push(`hidden 頁內容出現在輸出中: 「${t}」 in ${rel}`);
    }
  }

  const strict = opts.strictTodo ?? Boolean(process.env.CI || process.env.CF_PAGES);
  for (const f of files) {
    if (!isPublicKey(visibility, f.key) || !f.text.includes("TODO(")) continue;
    (strict ? errors : warnings).push(`public 頁內容含 TODO(: ${f.rel} (${f.key})`);
  }

  // (k) no _placeholder output
  for (const rel of outFiles) if (rel.includes("_placeholder")) errors.push(`_placeholder 輸出殘留: ${rel}`);

  return { errors, warnings };
}

export function checkBuild(outDir: string, visibility: VisibilityMap, opts: CheckOpts = {}): string[] {
  return checkBuildDetailed(outDir, visibility, opts).errors;
}

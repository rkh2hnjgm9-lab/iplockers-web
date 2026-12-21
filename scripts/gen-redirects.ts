import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { routePath } from "../src/lib/routes";
import { loadVisibility, type VisibilityMap } from "../src/lib/visibility";
import { resolveVisibility } from "../src/lib/content/visibility-file";

export type OldSiteMap = { zh: Record<string, string>; en: Record<string, string> };

const ORIGIN = "https://iplockers.net";

export function loadOldSiteMap(file = path.resolve(__dirname, "../redirects/old-site-map.yaml")): OldSiteMap {
  return parse(fs.readFileSync(file, "utf8")) as OldSiteMap;
}

/** Old path variants: `/x.html` also as `/x`; `/en/` also as `/en`; `/index.html` already covered by `/`. */
function variants(old: string): string[] {
  const out = [old];
  if (old.endsWith("/index.html")) out.push(old.slice(0, -"index.html".length - 1) || "/");
  else if (old.endsWith(".html")) out.push(old.slice(0, -5));
  if (old.length > 1 && old.endsWith("/")) out.push(old.slice(0, -1));
  return [...new Set(out)];
}

export function genNetlifyRedirects(map: OldSiteMap, visibility: VisibilityMap): string {
  const rows: string[] = [];
  const seen = new Set<string>();
  for (const lang of ["zh", "en"] as const) {
    for (const [old, key] of Object.entries(map[lang])) {
      const target = routePath(key, lang);
      if (!target) throw new Error(`轉址目標不存在: ${key} (${lang})`);
      if (resolveVisibility(visibility, key) !== "public") {
        throw new Error(`轉址目標 ${key} 不是 public，不可作為轉址目標（${old}）`);
      }
      for (const from of variants(old)) {
        if (seen.has(from)) continue;
        seen.add(from);
        rows.push(`${from}  ${ORIGIN}${target}  301!`);
      }
    }
  }
  return [
    "# 由 scripts/gen-redirects.ts 產生，請勿手改（npm run gen:redirects）",
    ...rows,
    "",
  ].join("\n");
}

if (require.main === module) {
  const out = path.resolve(__dirname, "../dist-handoff/netlify/_redirects");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, genNetlifyRedirects(loadOldSiteMap(), loadVisibility()));
  console.log(`已寫入 ${out}`);
}

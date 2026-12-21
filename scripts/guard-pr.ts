import { execSync } from "node:child_process";
import path from "node:path";

export type PrClass = "auto" | "needs-owner";

const OWNER_ONLY = new Set(["content/visibility.yaml", "content/site.yaml"]);
const IMG_EXT = /\.(jpg|jpeg|png|webp|avif)$/i;

/** 只動夥伴區（content/team/**、public/assets/img/**）→ auto；其餘（含空清單）→ needs-owner。刪除也算變更。 */
export function classifyPr(changedFiles: string[]): PrClass {
  if (changedFiles.length === 0) return "needs-owner";
  for (const raw of changedFiles) {
    if (raw.includes("\\") || raw.includes("\0")) return "needs-owner";
    const p = path.posix.normalize(raw.replace(/^\.\//, ""));
    if (p.startsWith("../") || p.startsWith("/") || p === "..") return "needs-owner";
    if (OWNER_ONLY.has(p)) return "needs-owner";
    if (p.startsWith("content/team/")) continue;
    if (p.startsWith("public/assets/img/") && IMG_EXT.test(p)) continue;
    return "needs-owner";
  }
  return "auto";
}

function listChangedFiles(prNumber?: string): string[] {
  // gh api 會同時回傳改名前的路徑（previous_filename），重新命名也不會漏判
  const cmd = prNumber
    ? `gh api repos/$GH_REPO/pulls/${Number(prNumber)}/files --paginate --jq '.[] | .filename, (.previous_filename // empty)'`
    : "git -c core.quotepath=false diff --name-only --no-renames origin/main...HEAD";
  return execSync(cmd, { encoding: "utf8" }).split("\n").map((s) => s.trim()).filter(Boolean);
}

// CLI：npx tsx scripts/guard-pr.ts [PR編號]  →  印出 auto 或 needs-owner
if (process.argv[1] && /guard-pr\.ts$/.test(process.argv[1])) {
  const result = classifyPr(listChangedFiles(process.argv[2]));
  console.log(result);
}

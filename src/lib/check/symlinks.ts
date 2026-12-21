import { lstatSync, readdirSync } from "node:fs";
import path from "node:path";

/** 回傳目錄樹內所有符號連結（相對於 root 的路徑）。 */
export function findSymlinks(dir: string, root = dir): string[] {
  const out: string[] = [];
  let entries: string[];
  try { entries = readdirSync(dir); } catch { return out; }
  for (const name of entries) {
    const full = path.join(dir, name);
    const st = lstatSync(full);
    if (st.isSymbolicLink()) out.push(path.relative(root, full) || name);
    else if (st.isDirectory()) out.push(...findSymlinks(full, root));
  }
  return out;
}

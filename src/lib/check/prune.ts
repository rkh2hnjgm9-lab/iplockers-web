import { existsSync, readdirSync, rmSync, rmdirSync, statSync } from "node:fs";
import path from "node:path";
import { allRoutes } from "../routes";
import { resolveVisibility } from "../content/visibility-file";
import type { VisibilityMap } from "../visibility";
import { hiddenOnlyImages, scanContent, walk, type CheckOpts } from "./content-scan";

/** Delete a hidden route's own output files (not subdirectories). Returns removed rel paths. */
function pruneRouteDir(outDir: string, urlPath: string): string[] {
  if (urlPath === "/") return [];
  const dir = path.join(outDir, urlPath);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const removed: string[] = [];
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isFile()) {
      rmSync(p);
      removed.push(path.relative(outDir, p));
    }
  }
  if (readdirSync(dir).length === 0) rmdirSync(dir);
  return removed;
}

function findPlaceholders(dir: string, outDir: string, acc: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (!statSync(p).isDirectory()) continue;
    if (n.includes("_placeholder")) acc.push(path.relative(outDir, p));
    else findPlaceholders(p, outDir, acc);
  }
  return acc;
}

export function pruneHidden(outDir: string, visibility: VisibilityMap, opts: CheckOpts = {}): string[] {
  const removed: string[] = [];
  for (const r of opts.routes ?? allRoutes()) {
    if (resolveVisibility(visibility, r.key) !== "hidden") continue;
    removed.push(...pruneRouteDir(outDir, r.zh));
    if (r.en) removed.push(...pruneRouteDir(outDir, r.en));
  }
  for (const rel of findPlaceholders(outDir, outDir)) {
    rmSync(path.join(outDir, rel), { recursive: true, force: true });
    removed.push(rel + "/");
  }
  for (const rel of walk(outDir)) {
    if (rel.includes("_placeholder") && existsSync(path.join(outDir, rel))) {
      rmSync(path.join(outDir, rel));
      removed.push(rel);
    }
  }
  for (const rel of hiddenOnlyImages(outDir, visibility, scanContent(opts))) {
    rmSync(path.join(outDir, rel));
    removed.push(rel);
  }
  return removed;
}

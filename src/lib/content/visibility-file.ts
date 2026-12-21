import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { visibilitySchema } from "./schemas";

export type VisibilityLevel = "hidden" | "noindex" | "public";

export function loadVisibility(dir: string = path.resolve(process.cwd(), "content")): Record<string, VisibilityLevel> {
  const raw = parse(readFileSync(path.join(dir, "visibility.yaml"), "utf8")) ?? {};
  return visibilitySchema.parse(raw);
}

export const ROUTE_KEYS = [
  "home", "team", "team.about", "team.highlights", "team.funkdation", "team.contact",
  "team.training", "team.announcements", "school", "school.dance", "school.training",
  "school.training.group", "school.training.private", "school.workshops", "school.rental",
  "school.coaches", "school.faq", "school.location",
] as const;

/** Fixed route key, or school.dance.<slug> / school.workshops.<slug>. */
export function isKnownKey(key: string): boolean {
  return (ROUTE_KEYS as readonly string[]).includes(key) || /^school\.(dance|workshops)\.[a-z0-9-]+$/.test(key);
}

/** Level of the key or its nearest listed dotted ancestor; undefined if none listed. */
export function resolveVisibility(vis: Record<string, VisibilityLevel>, key: string): VisibilityLevel | undefined {
  let k = key;
  for (;;) {
    if (k in vis) return vis[k];
    const i = k.lastIndexOf(".");
    if (i < 0) return undefined;
    k = k.slice(0, i);
  }
}

/** hidden if the key or its nearest listed dotted parent is hidden. Unlisted with no listed ancestor = not hidden. */
export function isHiddenKey(vis: Record<string, string>, key: string): boolean {
  return resolveVisibility(vis as Record<string, VisibilityLevel>, key) === "hidden";
}

import { isKnownKey, loadVisibility as loadFile, resolveVisibility, type VisibilityLevel } from "./content/visibility-file";

export type Visibility = VisibilityLevel;
export type VisibilityMap = Record<string, Visibility>;
export type RouteKey =
  | "home" | "team" | "team.about" | "team.highlights" | "team.funkdation" | "team.contact"
  | "team.training" | "team.announcements" | "school" | "school.dance" | "school.training"
  | "school.training.group" | "school.training.private" | "school.workshops" | "school.rental"
  | "school.coaches" | "school.faq" | "school.location";

/** content dir override (CONTENT_DIR) exists for tests only. */
export function loadVisibility(): VisibilityMap {
  return loadFile(process.env.CONTENT_DIR || undefined);
}

export function getVisibility(key: string): Visibility {
  if (!isKnownKey(key)) throw new Error(`未知的可見性 key: ${key}`);
  const v = resolveVisibility(loadVisibility(), key);
  if (v === undefined) throw new Error(`visibility.yaml 未列出 ${key}（且無上層可繼承）`);
  return v;
}

export const isBuilt = (key: string): boolean => getVisibility(key) !== "hidden";
export const isIndexable = (key: string): boolean => getVisibility(key) === "public";

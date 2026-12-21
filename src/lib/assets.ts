import { BASE_URL } from "./base-url";

/** Content image fields are relative to public/ (e.g. "assets/img/x.jpg"). */
const rel = (r: string) => r.replace(/^\/+/, "");

/** Root-relative URL for use in src/href attributes. */
export function assetUrl(r: string): string {
  return "/" + rel(r);
}

/** Absolute URL for metadata / JSON-LD. */
export function absoluteAssetUrl(r: string): string {
  return BASE_URL + "/" + rel(r);
}

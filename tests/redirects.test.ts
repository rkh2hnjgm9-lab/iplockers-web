import { describe, expect, it } from "vitest";
import { genNetlifyRedirects, loadOldSiteMap } from "../scripts/gen-redirects";
import { loadVisibility } from "../src/lib/visibility";

const map = loadOldSiteMap();
const vis = loadVisibility();
const lines = () => genNetlifyRedirects(map, vis).split("\n").filter((l) => l && !l.startsWith("#"));

describe("genNetlifyRedirects", () => {
  it("maps programs to funkdation in both forms", () => {
    const out = genNetlifyRedirects(map, vis);
    expect(out).toContain("/programs.html  https://iplockers.net/team/funkdation/  301!");
    expect(out).toContain("/programs  https://iplockers.net/team/funkdation/  301!");
    expect(out).toContain("/en/programs  https://iplockers.net/en/team/funkdation/  301!");
  });
  it("maps /en/ to /en/team/", () => {
    expect(genNetlifyRedirects(map, vis)).toContain("/en/  https://iplockers.net/en/team/  301!");
  });
  it("every rule ends with 301!", () => {
    for (const l of lines()) expect(l).toMatch(/ {2}301!$/);
  });
  it("covers the 12 old URLs", () => {
    const froms = new Set(lines().map((l) => l.split("  ")[0]));
    for (const u of ["/", "/index.html", "/about.html", "/programs.html", "/highlights.html", "/contact.html",
      "/en/", "/en/index.html", "/en/about.html", "/en/programs.html", "/en/highlights.html", "/en/contact.html"])
      expect(froms.has(u), u).toBe(true);
  });
  it("has extensionless variants", () => {
    const froms = new Set(lines().map((l) => l.split("  ")[0]));
    for (const u of ["/about", "/programs", "/highlights", "/contact", "/en", "/en/about", "/en/programs", "/en/highlights", "/en/contact"])
      expect(froms.has(u), u).toBe(true);
  });
  it("throws when a target is hidden", () => {
    expect(() => genNetlifyRedirects(map, { ...vis, "team.funkdation": "hidden" })).toThrow(/team\.funkdation/);
  });
});

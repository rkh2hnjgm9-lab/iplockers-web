import { afterEach, describe, expect, it } from "vitest";
import path from "node:path";
import { getVisibility, isBuilt, isIndexable } from "../src/lib/visibility";
import { allRoutes, routePath } from "../src/lib/routes";
import { pageMetadata } from "../src/lib/seo";
import sitemap from "../src/app/sitemap";
import robots from "../src/app/robots";
import * as sitemapMod from "../src/app/sitemap";
import * as robotsMod from "../src/app/robots";
import { validateContent } from "../src/lib/content/load";
import { renderMarkdown } from "../src/lib/content/markdown";

const fx = (p: string) => path.resolve(__dirname, "fixtures", p);
const use = (dir?: string) => {
  if (dir) process.env.CONTENT_DIR = fx(dir);
  else delete process.env.CONTENT_DIR;
};
afterEach(() => {
  delete process.env.CONTENT_DIR;
  delete process.env.DRAFTS_DIR;
});
const meta = (key: string, lang: "zh" | "en" = "zh") =>
  pageMetadata(key, { title: "T", description: "D", lang });

describe("getVisibility", () => {
  it("inherits hidden from parent", () => {
    use("vis-dance-hidden");
    expect(getVisibility("school.dance.locking")).toBe("hidden");
    expect(isBuilt("school.dance.locking")).toBe(false);
  });
  it("child override wins", () => {
    use("vis-dance-public");
    expect(getVisibility("school.dance.locking")).toBe("public");
    expect(getVisibility("school.dance.popping")).toBe("hidden");
    expect(isIndexable("school.dance.locking")).toBe(true);
  });
  it("throws on unlisted key (no listed ancestor)", () => {
    use("vis-dance-hidden");
    expect(() => getVisibility("school.faq")).toThrow();
  });
  it("throws on unknown/typo key", () => {
    use("vis-dance-hidden");
    expect(() => getVisibility("school.danse")).toThrow();
    expect(() => getVisibility("school.danse.locking")).toThrow();
  });
  it("noindex is built but not indexable", () => {
    use("vis-noindex");
    expect(isBuilt("team.about")).toBe(true);
    expect(isIndexable("team.about")).toBe(false);
  });
});

describe("validateContent known keys", () => {
  it("reports unknown visibility key", () => {
    const errs = validateContent(fx("vis-typo"));
    expect(errs).toContain("visibility.yaml: 未知的 key school.danse");
  });
});

describe("pageMetadata", () => {
  it("adds bidirectional alternates when public both sides", () => {
    const zh = meta("team.about", "zh");
    expect(zh.alternates?.languages).toMatchObject({
      en: "https://iplockers.net/en/team/about/",
      "zh-Hant": "https://iplockers.net/team/about/",
    });
    expect(zh.alternates?.canonical).toBe("https://iplockers.net/team/about/");
    const en = meta("team.about", "en");
    expect(en.alternates?.canonical).toBe("https://iplockers.net/en/team/about/");
    expect(en.alternates?.languages).toMatchObject({ "zh-Hant": "https://iplockers.net/team/about/" });
  });
  it("no alternates when hidden", () => {
    use("vis-noindex");
    expect(meta("team.training").alternates?.languages).toBeUndefined();
  });
  it("no alternates for zh-only pages", () => {
    use("vis-noindex");
    expect(meta("school").alternates?.languages).toBeUndefined();
  });
  it("noindex page gets robots.index false; public does not", () => {
    use("vis-noindex");
    expect((meta("team.about").robots as { index: boolean }).index).toBe(false);
    expect(meta("team").robots).toBeUndefined();
    expect(meta("team.about").alternates?.languages).toBeUndefined();
  });
});

describe("routes / sitemap / robots", () => {
  it("allRoutes lists workshop slugs from content", () => {
    process.env.DRAFTS_DIR = fx("drafts-ws");
    const r = allRoutes().find((x) => x.key === "school.workshops.2030-05-05-sample-workshop");
    expect(r).toBeTruthy();
    expect(routePath(r!.key, "zh")).toBe("/school/workshops/2030-05-05-sample-workshop/");
    expect(routePath("school.workshops", "zh")).toBe("/school/workshops/");
    expect(allRoutes().find((x) => x.key === "school.dance")?.group).toBe(true);
  });
  it("sitemap lists only public, non-group urls (both langs)", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toContain("https://iplockers.net/team/about/");
    expect(urls).toContain("https://iplockers.net/en/team/about/");
    expect(urls).toContain("https://iplockers.net/school/rental/");
    expect(urls.some((u) => u.includes("/team/training/") || u.includes("/school/dance") || u.includes("/school/faq"))).toBe(false);
  });
  it("sitemap omits noindex and hidden", () => {
    use("vis-noindex");
    process.env.DRAFTS_DIR = fx("drafts-ws");
    const urls = sitemap().map((e) => e.url);
    expect(urls).not.toContain("https://iplockers.net/team/about/");
    expect(urls).not.toContain("https://iplockers.net/en/team/about/");
    expect(urls).not.toContain("https://iplockers.net/school/rental/");
    expect(urls.some((u) => u.includes("sample-workshop"))).toBe(false);
    expect(urls).toContain("https://iplockers.net/team/");
  });
  it("robots points to sitemap; both force-static", () => {
    expect(robots().sitemap).toBe("https://iplockers.net/sitemap.xml");
    expect(sitemapMod.dynamic).toBe("force-static");
    expect(robotsMod.dynamic).toBe("force-static");
  });
});

describe("isSafeHref backslash", () => {
  it("rejects hrefs starting with \\ or /\\", () => {
    expect(renderMarkdown("[x](\\\\evil.com)")).not.toContain("<a");
    expect(renderMarkdown("[x](/\\evil.com)")).not.toContain("<a");
  });
});

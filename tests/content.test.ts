import { afterEach, describe, expect, it } from "vitest";
import path from "node:path";
import { toYouTubeId } from "../src/lib/content/youtube";
import { renderMarkdown } from "../src/lib/content/markdown";
import { loadSchool, loadSite, loadTeam, validateContent } from "../src/lib/content/load";
import { isHiddenKey, loadVisibility } from "../src/lib/content/visibility-file";

const fx = (p: string) => path.resolve(__dirname, "fixtures", p);
const drafts = fx("drafts");

describe("toYouTubeId", () => {
  it("accepts url forms and bare ids", () => {
    expect(toYouTubeId("https://youtu.be/ABLDSjX9sD0")).toBe("ABLDSjX9sD0");
    expect(toYouTubeId("https://www.youtube.com/watch?v=ABLDSjX9sD0&t=12")).toBe("ABLDSjX9sD0");
    expect(toYouTubeId("https://www.youtube.com/shorts/ABLDSjX9sD0")).toBe("ABLDSjX9sD0");
    expect(toYouTubeId("ABLDSjX9sD0")).toBe("ABLDSjX9sD0");
  });
  it("throws on garbage", () => {
    expect(() => toYouTubeId("hello world")).toThrow();
    expect(() => toYouTubeId("https://example.com/watch?v=ABLDSjX9sD0")).toThrow();
  });
});

describe("validateContent", () => {
  it("reports list-item errors", () => {
    const errs = validateContent(fx("content-bad"));
    expect(errs).toContain("videos.yaml 第 2 筆: title.en 缺少");
    expect(errs).toContain("milestones.yaml 第 1 筆: 圖片不存在 assets/img/nope.jpg");
  });
  it("rejects unsafe link fields", () => {
    const errs = validateContent(fx("content-bad")).filter((e) => e.startsWith("funkdation.yaml"));
    expect(errs.join("\n")).toContain("link 格式錯誤");
  });
  it("applies the draft rule (incl. parent inheritance) and missing-content rule", () => {
    const errs = validateContent(fx("content-bad"));
    expect(errs).toContain("草稿不可放進 repo: team/pages/training.zh.md");
    expect(errs).toContain("草稿不可放進 repo: school/dance/locking.md");
    expect(errs).toContain("缺少內容: team.about");
  });
  it("real content passes", () => {
    expect(validateContent("content")).toEqual([]);
  });
  it("drafts dir merges without tripping the draft rule", () => {
    expect(validateContent("content", { draftsDir: drafts })).toEqual([]);
  });
});

describe("loaders", () => {
  afterEach(() => {
    delete process.env.DRAFTS_DIR;
  });
  it("loadSite returns site info", () => {
    expect(loadSite().registration.en).toContain("1967");
  });
  it("returns empty stubs for hidden keys without drafts", () => {
    const team = loadTeam();
    expect(team.announcements).toEqual([]);
    expect(team.pages.training).toEqual({ zh: "", en: "" });
    expect(team.videos[0].youtube).toMatch(/^[\w-]{11}$/);
    const school = loadSchool();
    expect(school.dance).toEqual([]);
    expect(school.workshops).toEqual([]);
    expect(school.coaches).toEqual([]);
    expect(school.training.group.body).toBe("");
    expect(school.rental.title).toBe("場地租借");
  });
  it("overlays DRAFTS_DIR", () => {
    process.env.DRAFTS_DIR = drafts;
    expect(loadTeam().announcements).toHaveLength(1);
    expect(loadTeam().pages.training.zh).toContain("草稿");
    const school = loadSchool();
    expect(school.dance.map((d) => d.slug)).toEqual(["locking"]);
    expect(school.workshops.map((d) => d.slug)).toEqual(["split-squat"]);
    expect(school.training.group.title).toBe("團課");
  });
});

describe("visibility", () => {
  it("loads launch defaults", () => {
    const v = loadVisibility();
    expect(v["school.rental"]).toBe("public");
    expect(v["team.training"]).toBe("hidden");
  });
  it("hidden via nearest listed parent", () => {
    const v = loadVisibility();
    expect(isHiddenKey(v, "school.dance.locking")).toBe(true);
    expect(isHiddenKey(v, "school.rental")).toBe(false);
  });
});

describe("renderMarkdown", () => {
  it("escapes raw html", () => {
    const out = renderMarkdown("<script>alert(1)</script>");
    expect(out).not.toContain("<script");
    expect(renderMarkdown("a <b>x</b> b")).not.toContain("<b>");
  });
  it("blocks dangerous links, keeps safe ones", () => {
    expect(renderMarkdown("[x](javascript:alert(1))")).not.toContain("javascript:");
    expect(renderMarkdown("[x](JaVa&#x09;Script:alert(1))")).not.toContain("<a");
    expect(renderMarkdown("<javascript:alert(1)>")).not.toContain("<a");
    expect(renderMarkdown("[x](https://a.com)")).toContain('href="https://a.com"');
    expect(renderMarkdown("[x](/school)")).toContain('href="/school"');
    expect(renderMarkdown("[x](mailto:a@b.c)")).toContain("mailto:a@b.c");
  });
});

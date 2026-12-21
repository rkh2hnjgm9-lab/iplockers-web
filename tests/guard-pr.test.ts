import { describe, expect, it } from "vitest";
import { classifyPr } from "../scripts/guard-pr";

describe("classifyPr", () => {
  it("只動 content/team → auto", () => {
    expect(classifyPr(["content/team/videos.yaml"])).toBe("auto");
  });
  it("content/team + 圖片 → auto", () => {
    expect(classifyPr(["content/team/videos.yaml", "public/assets/img/a.jpg"])).toBe("auto");
  });
  it("含 visibility.yaml → needs-owner", () => {
    expect(classifyPr(["content/team/videos.yaml", "content/visibility.yaml"])).toBe("needs-owner");
  });
  it("含 site.yaml → needs-owner", () => {
    expect(classifyPr(["content/site.yaml"])).toBe("needs-owner");
  });
  it("動到 src/ scripts/ .github/ → needs-owner", () => {
    expect(classifyPr(["src/app/page.tsx"])).toBe("needs-owner");
    expect(classifyPr(["scripts/validate.ts"])).toBe("needs-owner");
    expect(classifyPr([".github/workflows/ci.yml"])).toBe("needs-owner");
  });
  it("content/school 與 package.json → needs-owner", () => {
    expect(classifyPr(["content/school/rental.md"])).toBe("needs-owner");
    expect(classifyPr(["package.json"])).toBe("needs-owner");
  });
  it("空清單 → needs-owner（保守）", () => {
    expect(classifyPr([])).toBe("needs-owner");
  });
  it("路徑穿越或名稱相似 → needs-owner", () => {
    expect(classifyPr(["content/team/../site.yaml"])).toBe("needs-owner");
    expect(classifyPr(["content/teamx/a.yaml"])).toBe("needs-owner");
    expect(classifyPr(["public/assets/img/../../x.js"])).toBe("needs-owner");
    expect(classifyPr(["./content/team/videos.yaml"])).toBe("auto");
  });
  it("圖片資料夾外的 public 檔 → needs-owner", () => {
    expect(classifyPr(["public/robots.txt"])).toBe("needs-owner");
  });
});

describe("classifyPr 副檔名與改名", () => {
  it("圖片只允許 jpg/jpeg/png/webp/avif", () => {
    for (const e of ["jpg", "jpeg", "png", "webp", "avif", "JPG"]) expect(classifyPr([`public/assets/img/a.${e}`])).toBe("auto");
    for (const e of ["svg", "js", "html", "gif", "json"]) expect(classifyPr([`public/assets/img/a.${e}`])).toBe("needs-owner");
  });
  it("改名來源在白名單外 → needs-owner", () => {
    expect(classifyPr(["content/team/x.yaml", "src/app/page.tsx"])).toBe("needs-owner");
  });
});

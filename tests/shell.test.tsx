// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import path from "node:path";
import { cleanup, render } from "@testing-library/react";
import SiteHeader from "../src/components/SiteHeader";
import SiteFooter from "../src/components/SiteFooter";
import Home from "../src/app/(zh)/page";

const fx = (p: string) => path.resolve(__dirname, "fixtures", p);
afterEach(() => {
  cleanup();
  delete process.env.CONTENT_DIR;
  delete process.env.DRAFTS_DIR;
});
const hrefs = (c: HTMLElement) => [...c.querySelectorAll("a")].map((a) => a.getAttribute("href"));

describe("SiteHeader", () => {
  it("hides the 培訓 link while team.training is hidden", () => {
    const { container } = render(<SiteHeader area="team" lang="zh" routeKey="team" />);
    expect(container.textContent).not.toContain("培訓");
    expect(hrefs(container)).not.toContain("/team/training/");
    expect(hrefs(container)).toContain("/team/about/");
  });
  it("shows the 培訓 link when team.training is built", () => {
    process.env.CONTENT_DIR = fx("vis-ann-public");
    const { container } = render(<SiteHeader area="team" lang="zh" routeKey="team" />);
    expect(hrefs(container)).toContain("/team/training/");
  });
  it("team area has a lang switch to the mirror page", () => {
    const { container } = render(<SiteHeader area="team" lang="zh" routeKey="team.about" />);
    expect(hrefs(container)).toContain("/en/team/about/");
  });
  it("no lang switch in school area; nav lists only built school pages", () => {
    const { container } = render(<SiteHeader area="school" lang="zh" routeKey="school" />);
    expect(hrefs(container).some((h) => h?.startsWith("/en/"))).toBe(false);
    expect(hrefs(container)).toContain("/school/rental/");
    expect(hrefs(container)).not.toContain("/school/faq/");
  });
});

describe("SiteFooter", () => {
  it("shows address from site.yaml, no 統一編號", () => {
    const { container } = render(<SiteFooter lang="zh" />);
    expect(container.textContent).toContain("柳州街80號3樓");
    expect(container.textContent).toContain("北市演藝團體第一九六七字號");
    expect(container.textContent).not.toContain("統一編號");
  });
  it("english footer", () => {
    const { container } = render(<SiteFooter lang="en" />);
    expect(container.textContent).toContain("Liuzhou St");
  });
});

describe("entry page", () => {
  it("links to /team/, /school/ and /school/rental/", () => {
    const { container } = render(<Home />);
    const h = hrefs(container);
    expect(h).toContain("/team/");
    expect(h).toContain("/school/");
    expect(h).toContain("/school/rental/");
  });
  it("no announcements section when hidden (even with draft data)", () => {
    process.env.DRAFTS_DIR = fx("drafts");
    const { container } = render(<Home />);
    expect(container.querySelector("[data-testid=announcements]")).toBeNull();
  });
  it("renders announcements when built and present", () => {
    process.env.CONTENT_DIR = fx("vis-ann-public");
    process.env.DRAFTS_DIR = fx("drafts");
    const { container } = render(<Home />);
    expect(container.querySelector("[data-testid=announcements]")?.textContent).toContain("公告");
  });
  it("no hard-coded recruitment copy", () => {
    const { container } = render(<Home />);
    expect(container.textContent).not.toMatch(/體驗課|預約|招生|報名/);
  });
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import path from "node:path";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { cleanup, render, within } from "@testing-library/react";
import Highlights from "../src/app/(zh)/team/highlights/page";
import AboutEn from "../src/app/(en)/en/team/about/page";
import Contact from "../src/app/(zh)/team/contact/page";
import ContactEn from "../src/app/(en)/en/team/contact/page";
import Training from "../src/app/(zh)/team/training/page";
import TrainingEn from "../src/app/(en)/en/team/training/page";
import TeamHome from "../src/app/(zh)/team/page";
import Funkdation from "../src/app/(zh)/team/funkdation/page";
import FunkdationEn from "../src/app/(en)/en/team/funkdation/page";
import { loadTeam, validateContent } from "../src/lib/content/load";
import { parsePage, parsePairs } from "../src/lib/content/sections";
import { generateMetadata as aboutMeta } from "../src/app/(zh)/team/about/page";

const root = path.resolve(__dirname, "..");
const fx = (p: string) => path.resolve(__dirname, "fixtures", p);
afterEach(() => {
  cleanup();
  delete process.env.CONTENT_DIR;
  delete process.env.DRAFTS_DIR;
});
const section = (c: HTMLElement, name: string) =>
  within(c).getByRole("heading", { name }).closest("section") as HTMLElement;

// 內容由夥伴更新：期望值一律從 content/ 推導，不可寫死影片數量、標題或數字，否則夥伴的 PR 會過不了 CI。
describe("team pages", () => {
  it("/team/highlights renders every battle and event video, in file order", () => {
    const { container } = render(<Highlights />);
    const cards = [...container.querySelectorAll("[data-yt]")].map((c) => c.getAttribute("data-yt"));
    const ids = (cat: string) => loadTeam().videos.filter((v) => v.category === cat).map((v) => v.youtube);
    expect(cards).toEqual([...ids("battle"), ...ids("event")]);
  });

  it("/en/team/about has the English milestones heading and entries", () => {
    const { container } = render(<AboutEn />);
    expect(container.querySelector("#milestones")).toBeTruthy();
    for (const m of loadTeam().milestones) expect(container.textContent).toContain(m.title.en);
  });

  it("/team/contact has the SurveyCake iframe and a mailto link", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector('iframe[src="https://www.surveycake.com/s/Beqlg"]')).toBeTruthy();
    expect(container.querySelector('a[href^="mailto:"]')).toBeTruthy();
    expect(container.querySelector('a[href="https://line.me/ti/p/@iplockers"]')).toBeTruthy();
  });

  it("contact renders every section heading and cases contain a video (zh+en)", () => {
    for (const [C, lang] of [[Contact, "zh"], [ContactEn, "en"]] as const) {
      const { container, unmount } = render(<C />);
      const { sections } = parsePage(loadTeam().pages.contact[lang]);
      for (const s of sections.filter((x) => x.title)) {
        expect(within(container).getAllByRole("heading", { name: s.title }).length).toBeGreaterThan(0);
      }
      const cases = sections.find((s) => s.id === "cases");
      expect(cases).toBeTruthy();
      expect(section(container, cases!.title).querySelector("[data-yt]")).toBeTruthy();
      unmount();
    }
  });

  it("funkdation renders growth bars from yaml (zh+en)", () => {
    for (const C of [Funkdation, FunkdationEn]) {
      const { container, unmount } = render(<C />);
      const bars = [...container.querySelectorAll("[data-value]")].map((b) => b.getAttribute("data-value"));
      expect(bars).toEqual((loadTeam().funkdation.editions ?? []).map((e) => String(e.value)));
      unmount();
    }
  });

  it("team home renders stats and achievements", () => {
    const { container } = render(<TeamHome />);
    const team = loadTeam();
    const stats = parsePage(team.pages.home.zh).sections.find((s) => s.id === "stats");
    const pairs = parsePairs(stats?.body ?? "");
    expect(pairs.length).toBeGreaterThan(0);
    for (const [n] of pairs) expect(container.textContent).toContain(n);
    for (const a of team.achievements) expect(container.textContent).toContain(a.title.zh);
  });

  it("training page renders a stub (no throw) when hidden and no repo content", () => {
    expect(() => render(<Training />)).not.toThrow();
    expect(() => render(<TrainingEn />)).not.toThrow();
  });

  it("training page shows draft content when DRAFTS_DIR overlays it", () => {
    process.env.DRAFTS_DIR = fx("drafts");
    const { container } = render(<Training />);
    expect(container.textContent).toContain("草稿內容");
  });

  it("home has no stray stats heading; footer shows the 80 address", () => {
    const zh = render(<TeamHome />);
    expect(within(zh.container).queryByRole("heading", { name: "數據" })).toBeNull();
    expect(zh.container.textContent).toContain("柳州街80號3樓");
    zh.unmount();
    const en = render(<FunkdationEn />);
    expect(en.container.textContent).toContain("No. 80, Liuzhou St");
  });

  it("metadata uses pageMetadata", () => {
    const m = aboutMeta() as { title?: string; alternates?: { canonical?: string } };
    expect(m.alternates?.canonical).toBe("https://iplockers.net/team/about/");
  });
});

describe("migrated content", () => {
  it("content/ validates", () => {
    expect(validateContent(path.join(root, "content"))).toEqual([]);
  });
  it("no 統一編號, no stale address, no hard-coded LINE URL in team pages", () => {
    const dir = path.join(root, "content/team");
    const walk = (d: string): string[] =>
      readdirSync(d).flatMap((n) => {
        const p = path.join(d, n);
        return statSync(p).isDirectory() ? walk(p) : [p];
      });
    for (const f of walk(dir)) {
      const t = readFileSync(f, "utf8");
      expect(t, f).not.toMatch(/統一編號|統編/);
      expect(t, f).not.toMatch(/柳州街\s*30/);
      expect(t, f).not.toContain("line.me");
    }
  });
  it("hidden-key content is not in the repo", () => {
    expect(existsSync(path.join(root, "content/team/pages/training.zh.md"))).toBe(false);
    expect(existsSync(path.join(root, "content/team/announcements.yaml"))).toBe(false);
  });
  it("images stay <= 700KB", () => {
    const dir = path.join(root, "public/assets/img");
    for (const n of readdirSync(dir)) expect(statSync(path.join(dir, n)).size, n).toBeLessThanOrEqual(700 * 1024);
  });
});

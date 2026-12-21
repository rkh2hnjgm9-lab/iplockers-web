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
import { validateContent } from "../src/lib/content/load";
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

describe("team pages", () => {
  it("/team/highlights renders 10 video cards, first is the first migrated video", () => {
    const { container } = render(<Highlights />);
    const cards = container.querySelectorAll("[data-yt]");
    expect(cards.length).toBe(10);
    expect(cards[0].getAttribute("data-yt")).toBe("CHT5qtki3Lw");
  });

  it("/en/team/about has the English milestones heading and entries", () => {
    const { container } = render(<AboutEn />);
    expect(within(container).getByRole("heading", { name: "Key Milestones" })).toBeTruthy();
    expect(container.textContent).toContain("Presidential Cup");
  });

  it("/team/contact has the SurveyCake iframe and a mailto link", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector('iframe[src="https://www.surveycake.com/s/Beqlg"]')).toBeTruthy();
    expect(container.querySelector('a[href^="mailto:"]')).toBeTruthy();
    expect(container.querySelector('a[href="https://line.me/ti/p/@iplockers"]')).toBeTruthy();
  });

  it("commercial sections exist (zh) and cases contain a video", () => {
    const { container } = render(<Contact />);
    for (const n of ["表演形式", "適合的活動", "演出案例", "邀約流程"]) {
      expect(within(container).getByRole("heading", { name: n })).toBeTruthy();
    }
    expect(section(container, "演出案例").querySelector("[data-yt]")).toBeTruthy();
  });

  it("commercial sections exist (en)", () => {
    const { container } = render(<ContactEn />);
    for (const n of ["Performance formats", "Suitable events", "Past performances", "Booking process"]) {
      expect(within(container).getByRole("heading", { name: n })).toBeTruthy();
    }
    expect(section(container, "Past performances").querySelector("[data-yt]")).toBeTruthy();
  });

  it("funkdation renders growth bars from yaml (zh+en)", () => {
    for (const C of [Funkdation, FunkdationEn]) {
      const { container, unmount } = render(<C />);
      const bars = [...container.querySelectorAll("[data-value]")].map((b) => b.getAttribute("data-value"));
      expect(bars).toEqual(["33", "50", "66", "100"]);
      unmount();
    }
  });

  it("team home renders stats and achievements", () => {
    const { container } = render(<TeamHome />);
    expect(container.textContent).toContain("2009");
    expect(container.textContent).toContain("HIP HOP INTERNATIONAL");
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

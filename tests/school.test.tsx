// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import path from "node:path";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import SchoolHome from "../src/app/(zh)/school/page";
import Rental from "../src/app/(zh)/school/rental/page";
import Location from "../src/app/(zh)/school/location/page";
import { generateStaticParams as danceParams, dynamicParams as danceDyn } from "../src/app/(zh)/school/dance/[slug]/page";
import { generateStaticParams as wsParams, dynamicParams as wsDyn } from "../src/app/(zh)/school/workshops/[slug]/page";
import SchoolBlocks from "../src/components/school/SchoolBlocks";

const root = path.resolve(__dirname, "..");
const fx = (p: string) => path.resolve(__dirname, "fixtures", p);
afterEach(() => {
  cleanup();
  delete process.env.CONTENT_DIR;
  delete process.env.DRAFTS_DIR;
});

describe("school home", () => {
  it("launch visibility: only rental + location blocks", () => {
    const { container } = render(<SchoolHome />);
    const t = container.querySelector("main")!.textContent!;
    expect(t).toContain("場地租借");
    expect(t).toContain("交通位置");
    expect(t).not.toMatch(/課程|師資/);
  });
  it("SchoolBlocks renders only built blocks", () => {
    const only = { "school.rental": true, "school.location": true };
    const a = render(<SchoolBlocks visibility={only} />);
    expect(a.container.textContent).not.toMatch(/課程|師資/);
    cleanup();
    const b = render(<SchoolBlocks visibility={{ ...only, "school.coaches": true, "school.training": true }} />);
    expect(b.container.textContent).toContain("師資");
    expect(b.container.textContent).toContain("體能訓練");
  });
});

describe("rental / location", () => {
  it("rental has LINE and phone, no form iframe", () => {
    const { container } = render(<Rental />);
    expect(container.querySelector('a[href="https://line.me/ti/p/@iplockers"]')).toBeTruthy();
    expect(container.querySelector('a[href^="tel:"]')).toBeTruthy();
    expect(container.querySelector("iframe")).toBeNull();
  });
  it("location embeds a Google map via controlled iframe", () => {
    const { container } = render(<Location />);
    const f = container.querySelector("iframe");
    expect(f?.getAttribute("src")).toMatch(/^https:\/\/www\.google\.com\/maps/);
  });
});

describe("dynamic routes", () => {
  it("dynamicParams is false", () => {
    expect(danceDyn).toBe(false);
    expect(wsDyn).toBe(false);
  });
  it("all hidden -> placeholder", () => {
    process.env.DRAFTS_DIR = fx("drafts");
    expect(danceParams()).toEqual([{ slug: "_placeholder" }]);
    expect(wsParams()).toEqual([{ slug: "_placeholder" }]);
  });
  it("school.dance.locking public -> locking only", () => {
    process.env.CONTENT_DIR = fx("vis-dance-public");
    process.env.DRAFTS_DIR = fx("drafts");
    expect(danceParams()).toEqual([{ slug: "locking" }]);
  });
  it("no drafts at all -> placeholder", () => {
    process.env.CONTENT_DIR = fx("vis-dance-public");
    expect(danceParams()).toEqual([{ slug: "_placeholder" }]);
  });
});

describe("no hard-coded recruitment copy in src", () => {
  const walk = (d: string): string[] =>
    readdirSync(d).flatMap((n) => {
      const p = path.join(d, n);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  it("src has no 體驗課 / 預約體驗", () => {
    for (const f of walk(path.join(root, "src"))) {
      const t = readFileSync(f, "utf8");
      expect(t, f).not.toMatch(/體驗課|預約體驗/);
    }
  });
});

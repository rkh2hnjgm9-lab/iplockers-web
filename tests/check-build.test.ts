import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkBuildDetailed, checkBuild } from "../src/lib/check/check";
import { pruneHidden } from "../src/lib/check/prune";
import type { RouteEntry } from "../src/lib/routes";
import type { VisibilityMap } from "../src/lib/visibility";
import sitemap from "../src/app/sitemap";

const BASE = "https://iplockers.net";
const routes: RouteEntry[] = [
  { key: "home", zh: "/" },
  { key: "team", zh: "/team/", en: "/en/team/" },
  { key: "team.training", zh: "/team/training/", en: "/en/team/training/" },
  { key: "school", zh: "/school/" },
  { key: "school.dance", zh: "/school/dance/", group: true },
  { key: "school.dance.locking", zh: "/school/dance/locking/" },
  { key: "school.workshops", zh: "/school/workshops/", group: true },
  { key: "school.workshops.x", zh: "/school/workshops/x/" },
];
const vis: VisibilityMap = {
  home: "public", team: "public", "team.training": "hidden", school: "public",
  "school.dance": "hidden", "school.workshops": "hidden", "school.workshops.x": "public",
};

let tmp: string;
let out: string;
let content: string;
beforeEach(() => {
  tmp = mkdtempSync(path.join(os.tmpdir(), "chk-"));
  out = path.join(tmp, "out");
  content = path.join(tmp, "content");
  mkdirSync(out);
  mkdirSync(content);
});
afterEach(() => {
  rmSync(tmp, { recursive: true, force: true });
  delete process.env.CI;
  delete process.env.CF_PAGES;
  delete process.env.CONTENT_DIR;
});

const put = (root: string, rel: string, data: string | Buffer = "") => {
  const p = path.join(root, rel);
  mkdirSync(path.dirname(p), { recursive: true });
  writeFileSync(p, data);
};
const page = (opts: { body?: string; head?: string } = {}) =>
  `<!DOCTYPE html><html><head>${opts.head ?? ""}</head><body>${opts.body ?? ""}</body></html>`;
const alt = (zh: string, en: string) =>
  `<link rel="alternate" hrefLang="zh-Hant" href="${BASE}${zh}"/><link rel="alternate" hrefLang="en" href="${BASE}${en}"/>`;
const smap = (paths: string[]) =>
  `<?xml version="1.0"?><urlset>${paths.map((p) => `<url><loc>${BASE}${p}</loc></url>`).join("")}</urlset>`;

/** clean public site: home, team (zh+en), school, workshops/x, school/dance + hidden pages absent */
function cleanSite() {
  put(out, "index.html", page({ body: `<a href="/team/">t</a><a href="/school/">s</a><a href="#top">a</a><a href="mailto:a@b.c">m</a><a href="https://x.com/">e</a>` }));
  put(out, "team/index.html", page({ head: alt("/team/", "/en/team/") }));
  put(out, "en/team/index.html", page({ head: alt("/team/", "/en/team/") }));
  put(out, "school/index.html", page({ body: `<a href="/school/workshops/x">w</a><img src="/assets/a.jpg">` }));
  put(out, "school/workshops/x/index.html", page());
  put(out, "assets/a.jpg", "x");
  put(out, "sitemap.xml", smap(["/", "/team/", "/en/team/", "/school/", "/school/workshops/x/"]));
}
const opts = () => ({ routes, contentDir: content, draftsDir: undefined, publicDir: path.join(tmp, "nopublic") });

describe("checkBuild", () => {
  it("clean fixture -> []", () => {
    cleanSite();
    expect(checkBuild(out, vis, opts())).toEqual([]);
  });

  it("(a) hidden page output", () => {
    cleanSite();
    put(out, "team/training/index.html", page());
    expect(checkBuild(out, vis, opts())).toContain("hidden 頁面被輸出: /team/training/");
  });

  it("(d) broken internal link", () => {
    cleanSite();
    put(out, "school/index.html", page({ body: `<a href="/school/dance/locking/">x</a>` }));
    expect(checkBuild(out, vis, opts())).toContain("內部連結失效: /school/ → /school/dance/locking/");
  });

  it("(b) sitemap lists noindex page / misses public page", () => {
    cleanSite();
    put(out, "sitemap.xml", smap(["/", "/team/", "/en/team/", "/school/", "/team/training/"]));
    const errs = checkBuild(out, vis, opts());
    expect(errs.some((e) => e.includes("sitemap") && e.includes("/team/training/"))).toBe(true);
    expect(errs.some((e) => e.includes("sitemap") && e.includes("/school/workshops/x/"))).toBe(true);
  });

  it("(c) noindex page needs robots meta", () => {
    cleanSite();
    const v = { ...vis, "school.workshops.x": "noindex" as const };
    put(out, "sitemap.xml", smap(["/", "/team/", "/en/team/", "/school/"]));
    expect(checkBuild(out, v, opts()).some((e) => e.includes("noindex") && e.includes("/school/workshops/x/"))).toBe(true);
    put(out, "school/workshops/x/index.html", page({ head: `<meta name="robots" content="noindex"/>` }));
    expect(checkBuild(out, v, opts())).toEqual([]);
  });

  it("(f) oversized image", () => {
    cleanSite();
    put(out, "assets/big.jpg", Buffer.alloc(800 * 1024));
    expect(checkBuild(out, vis, opts()).some((e) => e.includes("assets/big.jpg") && e.includes("700KB"))).toBe(true);
  });

  it("(g) hreflang target must exist and link back", () => {
    cleanSite();
    put(out, "en/team/index.html", page());
    expect(checkBuild(out, vis, opts()).some((e) => e.includes("hreflang") && e.includes("/en/team/"))).toBe(true);
    rmSync(path.join(out, "en/team/index.html"));
    expect(checkBuild(out, vis, opts()).some((e) => e.includes("hreflang") && e.includes("/en/team/"))).toBe(true);
  });

  it("(h) tax id strings on public pages", () => {
    cleanSite();
    put(out, "team/index.html", page({ head: alt("/team/", "/en/team/"), body: "統一編號 123" }));
    expect(checkBuild(out, vis, opts()).some((e) => e.includes("統一編號"))).toBe(true);
  });

  it("(i) hidden titles anywhere in out (incl .txt and js)", () => {
    cleanSite();
    put(content, "school/dance/locking.md", "---\ntitle: 鎖舞祕密課\ndescription: d\n---\n\nbody\n");
    expect(checkBuild(out, vis, opts())).toEqual([]);
    put(out, "_next/static/c.js", 'var a="鎖舞祕密課"');
    const errs = checkBuild(out, vis, opts());
    expect(errs.some((e) => e.includes("鎖舞祕密課") && e.includes("_next/static/c.js"))).toBe(true);
  });

  it("(i) generic title shared with public content does NOT trigger", () => {
    cleanSite();
    put(content, "school/dance/locking.md", "---\ntitle: 體能訓練\ndescription: d\n---\n\nb\n");
    put(content, "team/pages/home.zh.md", "我們提供體能訓練與舞蹈");
    put(out, "team/index.txt", "體能訓練");
    expect(checkBuild(out, vis, opts())).toEqual([]);
  });

  it("(i) hidden body fingerprint leaked into an RSC .txt triggers; binary files are skipped", () => {
    cleanSite();
    const line = "這是只有隱藏頁才會出現的獨特內文句子用來偵測洩漏";
    put(content, "school/dance/locking.md", `---\ntitle: 體能訓練\ndescription: d\n---\n\n${line}\n`);
    put(out, "assets/pic.jpg", Buffer.from([0xff, 0xd8, 0xe4, 0xff]));
    expect(checkBuild(out, vis, opts())).toEqual([]);
    put(out, "school/__next.school.txt", `1:"${line}"`);
    const errs = checkBuild(out, vis, opts());
    expect(errs.some((e) => e.includes(line) && e.includes("school/__next.school.txt"))).toBe(true);
    // the same line also in public content -> public vocabulary, no error
    put(content, "team/pages/home.zh.md", line);
    expect(checkBuild(out, vis, opts())).toEqual([]);
  });

  it("(e) image path match respects boundaries", () => {
    cleanSite();
    put(out, "assets/a.jpg", "x");
    put(content, "school/dance/locking.md", "---\ntitle: T\ndescription: d\nimage: assets/xa.jpg\n---\n\nb\n");
    expect(checkBuild(out, vis, opts())).toEqual([]);
  });

  it("(k) _placeholder in a filename is caught", () => {
    cleanSite();
    put(out, "school/__next.school.dance._placeholder.txt");
    expect(checkBuild(out, vis, opts()).some((e) => e.includes("_placeholder"))).toBe(true);
  });

  it("(e) image referenced only by hidden content", () => {
    cleanSite();
    put(out, "assets/secret.jpg", "x");
    put(content, "school/dance/locking.md", "---\ntitle: T\ndescription: d\nimage: assets/secret.jpg\n---\n\nb\n");
    expect(checkBuild(out, vis, opts()).some((e) => e.includes("assets/secret.jpg"))).toBe(true);
    put(content, "team/pages/home.zh.md", "![x](/assets/secret.jpg)");
    expect(checkBuild(out, vis, opts())).toEqual([]);
  });

  it("(j) TODO( in public content: warn locally, error in CI / CF_PAGES", () => {
    cleanSite();
    put(content, "school/rental.md", "---\ntitle: r\ndescription: d\n---\n\n坪數 TODO(Tony)\n");
    const v = { ...vis, "school.rental": "public" as const };
    put(out, "school/rental/index.html", page());
    put(out, "sitemap.xml", smap(["/", "/team/", "/en/team/", "/school/", "/school/workshops/x/", "/school/rental/"]));
    const r = [...routes, { key: "school.rental", zh: "/school/rental/" }];
    const o = { ...opts(), routes: r };
    delete process.env.CI;
    delete process.env.CF_PAGES;
    const local = checkBuildDetailed(out, v, o);
    expect(local.errors).toEqual([]);
    expect(local.warnings.some((w) => w.includes("school/rental.md"))).toBe(true);
    process.env.CI = "true";
    expect(checkBuild(out, v, o).some((e) => e.includes("TODO(") && e.includes("school/rental.md"))).toBe(true);
    delete process.env.CI;
    process.env.CF_PAGES = "1";
    expect(checkBuild(out, v, o).some((e) => e.includes("TODO("))).toBe(true);
  });

  it("(j) TODO( in hidden content is ignored", () => {
    cleanSite();
    process.env.CI = "true";
    put(content, "school/dance/locking.md", "---\ntitle: T\ndescription: d\n---\n\nTODO(x)\n");
    expect(checkBuild(out, vis, opts())).toEqual([]);
  });

  it("(k) _placeholder leftovers", () => {
    cleanSite();
    put(out, "school/workshops/_placeholder/index.html", page());
    expect(checkBuild(out, vis, opts()).some((e) => e.includes("_placeholder"))).toBe(true);
  });
});

describe("pruneHidden", () => {
  it("removes hidden route's own files only; keeps public child; drops _placeholder", () => {
    cleanSite();
    for (const f of ["index.html", "index.txt", "__next._tree.txt", "__next.team.training.txt"]) put(out, `team/training/${f}`);
    put(out, "en/team/training/index.html");
    for (const f of ["index.html", "index.txt", "__next._full.txt"]) put(out, `school/workshops/${f}`);
    put(out, "school/workshops/x/index.txt");
    put(out, "school/workshops/x/__next.school.workshops.x.txt");
    put(out, "school/workshops/_placeholder/index.html");
    const removed = pruneHidden(out, vis, opts());
    expect(existsSync(path.join(out, "team/training"))).toBe(false);
    expect(existsSync(path.join(out, "en/team/training"))).toBe(false);
    expect(existsSync(path.join(out, "school/workshops/index.html"))).toBe(false);
    expect(existsSync(path.join(out, "school/workshops/__next._full.txt"))).toBe(false);
    expect(existsSync(path.join(out, "school/workshops/_placeholder"))).toBe(false);
    expect(existsSync(path.join(out, "school/workshops/x/index.html"))).toBe(true);
    expect(existsSync(path.join(out, "school/workshops/x/__next.school.workshops.x.txt"))).toBe(true);
    expect(existsSync(path.join(out, "index.html"))).toBe(true);
    expect(removed).toContain("team/training/index.html");
    expect(readdirSync(path.join(out, "school/workshops")).sort()).toEqual(["x"]);
  });

  it("deletes images only referenced by hidden content; keeps shared and unreferenced", () => {
    cleanSite();
    put(out, "assets/hid.jpg");
    put(out, "assets/shared.jpg");
    put(out, "assets/free.jpg");
    put(content, "school/dance/locking.md", "---\ntitle: T\ndescription: d\nimage: assets/hid.jpg\n---\n\n![](/assets/shared.jpg)\n");
    put(content, "team/pages/home.zh.md", "![](/assets/shared.jpg)");
    pruneHidden(out, vis, opts());
    expect(existsSync(path.join(out, "assets/hid.jpg"))).toBe(false);
    expect(existsSync(path.join(out, "assets/shared.jpg"))).toBe(true);
    expect(existsSync(path.join(out, "assets/free.jpg"))).toBe(true);
    expect(checkBuild(out, vis, opts())).toEqual([]);
  });
});

describe("sitemap includes group routes that have pages", () => {
  it("public school.dance index is listed; hidden is not", () => {
    process.env.CONTENT_DIR = path.resolve(__dirname, "fixtures/vis-group-public");
    const urls = sitemap().map((s) => s.url);
    expect(urls).toContain(`${BASE}/school/dance/`);
    expect(urls).not.toContain(`${BASE}/school/workshops/`);
  });
});

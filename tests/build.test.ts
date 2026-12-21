import { beforeAll, describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "..");

describe("static export build", () => {
  beforeAll(async () => {
    rmSync(path.join(root, "out"), { recursive: true, force: true });
    // npm run build = validate + next build + postbuild (prune-hidden + check:build)
    // async spawn: a sync exec would block the vitest worker and trip its RPC timeout
    await new Promise<void>((resolve, reject) => {
      const child = spawn("npm", ["run", "build"], {
        cwd: root,
        stdio: "inherit",
        env: { ...process.env, CI: "", CF_PAGES: "", DRAFTS_DIR: "", CONTENT_DIR: "" },
      });
      child.on("error", reject);
      child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`npm run build exited with ${code}`))));
    });
  }, 180_000);

  it("produces out/index.html", () => {
    expect(existsSync(path.join(root, "out/index.html"))).toBe(true);
  });

  it("produces out/404.html", () => {
    expect(existsSync(path.join(root, "out/404.html"))).toBe(true);
  });

  it("404.html is the custom page", () => {
    expect(readFileSync(path.join(root, "out/404.html"), "utf8")).toContain("找不到這個頁面");
  });

  it("prunes hidden routes and placeholders", () => {
    expect(existsSync(path.join(root, "out/team/training/index.html"))).toBe(false);
    expect(existsSync(path.join(root, "out/school/dance/index.html"))).toBe(false);
    expect(existsSync(path.join(root, "out/school/dance/_placeholder"))).toBe(false);
    expect(existsSync(path.join(root, "out/school/workshops/_placeholder"))).toBe(false);
    expect(existsSync(path.join(root, "out/team/about/index.html"))).toBe(true);
  });

  it("sets html lang per area", () => {
    const lang = (f: string) => /<html[^>]*\blang="([^"]+)"/.exec(readFileSync(path.join(root, f), "utf8"))?.[1];
    expect(lang("out/team/index.html")).toBe("zh-Hant");
    expect(lang("out/en/team/index.html")).toBe("en");
    expect(lang("out/index.html")).toBe("zh-Hant");
  });
});

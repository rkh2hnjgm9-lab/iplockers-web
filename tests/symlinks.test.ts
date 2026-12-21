import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { findSymlinks } from "../src/lib/check/symlinks";

describe("findSymlinks", () => {
  it("找出巢狀符號連結", () => {
    const d = mkdtempSync(path.join(tmpdir(), "sl-"));
    mkdirSync(path.join(d, "a"));
    writeFileSync(path.join(d, "a/f.txt"), "x");
    expect(findSymlinks(d)).toEqual([]);
    symlinkSync("/etc/passwd", path.join(d, "a/link.txt"));
    expect(findSymlinks(d)).toEqual(["a/link.txt"]);
  });
  it("實際 content/ 與 public/ 沒有符號連結", () => {
    expect(findSymlinks(path.resolve(__dirname, "../content"))).toEqual([]);
    expect(findSymlinks(path.resolve(__dirname, "../public"))).toEqual([]);
  });
});

import path from "node:path";
import { findSymlinks } from "../src/lib/check/symlinks";
import { validateContent } from "../src/lib/content/load";

const errors = validateContent(path.resolve(process.cwd(), "content"), {
  draftsDir: process.env.DRAFTS_DIR || undefined,
});
for (const d of ["content", "public"]) {
  for (const l of findSymlinks(path.resolve(process.cwd(), d))) errors.push(`不允許符號連結: ${d}/${l}`);
}
if (errors.length) {
  console.error(`內容驗證失敗 (${errors.length} 個錯誤):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("內容驗證通過");

import path from "node:path";
import { checkBuildDetailed } from "../src/lib/check/check";
import { loadVisibility } from "../src/lib/visibility";

const { errors, warnings } = checkBuildDetailed(path.resolve(process.cwd(), "out"), loadVisibility());
for (const w of warnings) console.warn(`警告: ${w}`);
if (errors.length) {
  console.error(`建置後檢查失敗 (${errors.length} 個錯誤):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`建置後檢查通過${warnings.length ? `（${warnings.length} 個警告）` : ""}`);

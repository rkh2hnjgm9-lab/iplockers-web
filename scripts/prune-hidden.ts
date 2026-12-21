import path from "node:path";
import { pruneHidden } from "../src/lib/check/prune";
import { loadVisibility } from "../src/lib/visibility";

const removed = pruneHidden(path.resolve(process.cwd(), "out"), loadVisibility());
console.log(`prune-hidden: 移除 ${removed.length} 項`);
for (const r of removed) console.log(`  - ${r}`);

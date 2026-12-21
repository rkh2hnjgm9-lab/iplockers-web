import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: { jsx: "automatic" },
  // next/link reads this build-time flag; mirror next.config.ts trailingSlash
  define: { "process.env.__NEXT_TRAILING_SLASH": JSON.stringify(true) },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { include: ["tests/**/*.test.{ts,tsx}"], testTimeout: 30000 },
});

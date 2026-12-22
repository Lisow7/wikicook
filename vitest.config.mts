import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    environment: "node",
    // next-intl importe « next/navigation » sans extension : à transformer par Vitest.
    server: { deps: { inline: ["next-intl"] } },
    coverage: {
      provider: "v8",
      include: ["src/lib/domain/**"],
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90 },
    },
  },
});

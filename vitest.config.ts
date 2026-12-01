import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname) } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      include: ["lib/site/**", "app/sitemap.ts", "lib/utils/**", "lib/utils.ts", "lib/utils-ol.ts", "lib/ollama/client.ts"],
      reporter: ["text-summary", "lcov"],
    },
  },
});

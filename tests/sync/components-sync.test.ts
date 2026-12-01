import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

// These components must derive their model lists from curated-models.json
// (the single source of truth) rather than hard-coding names.
describe.each(["components/faqs-2.tsx", "components/settings/ModelDownload.tsx"])(
  "%s",
  (file) => {
    const src = read(file);
    const code = src.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
    it("imports lib/models/curated-models.json", () => {
      expect(src).toMatch(/from "@\/lib\/models\/curated-models\.json"/);
    });
    it("does not hard-code curated model ids", () => {
      const data = JSON.parse(read("lib/models/curated-models.json"));
      for (const m of data.models) {
        expect(code, `${file} hard-codes ${m.value}`).not.toContain(`"${m.value}"`);
      }
    });
  }
);

describe("components/integrations-8.tsx", () => {
  it("only advertises providers present in curated-models.json", () => {
    const src = read("components/integrations-8.tsx");
    const providers = new Set<string>(
      JSON.parse(read("lib/models/curated-models.json")).models.map((m: { provider: string }) => m.provider.toLowerCase())
    );
    const names = [...src.matchAll(/name="([^"]+)"/g)].flatMap((m) => m[1].toLowerCase().split(/\s*&\s*/));
    const modelNames = names.filter((n) => n !== "ollama");
    expect(modelNames.length).toBeGreaterThan(0);
    for (const n of modelNames) {
      const ok = [...providers].some((p) => p.includes(n)) ||
        JSON.parse(read("lib/models/curated-models.json")).models.some((m: { value: string; label: string }) =>
          m.value.toLowerCase().includes(n) || m.label.toLowerCase().includes(n));
      expect(ok, `integrations-8 lists "${n}" which is not in curated-models.json`).toBe(true);
    }
  });
});

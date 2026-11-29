import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { z } from "zod";

const root = (p: string) => new URL(`../../${p}`, import.meta.url);
const read = (p: string) => readFileSync(root(p), "utf8");

const ModelSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
  provider: z.string().min(1),
  category: z.string().min(1),
  sizeGB: z.number().positive().max(200),
  minMemoryGB: z.number().int().positive().max(512),
  capabilities: z.array(z.string()).min(1),
  requiresOllama: z.string().regex(/^\d+\.\d+\.\d+$/).optional(),
});
const FileSchema = z.object({
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  source: z.string().url(),
  selectionRules: z.string().min(1),
  defaultModel: z.string(),
  minOllamaVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  models: z.array(ModelSchema).min(1),
});

const data = FileSchema.parse(JSON.parse(read("lib/models/curated-models.json")));
const ver = (v: string) => v.split(".").map(Number);
const cmp = (a: string, b: string) => {
  const [x, y] = [ver(a), ver(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};

describe("curated-models.json schema", () => {
  it("has unique model ids", () => {
    const ids = data.models.map((m) => m.value);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("defaultModel exists in the list", () => {
    expect(data.models.map((m) => m.value)).toContain(data.defaultModel);
  });
  it("model size fits within its minimum memory (<=70% of RAM)", () => {
    for (const m of data.models) expect(m.sizeGB, m.value).toBeLessThanOrEqual(m.minMemoryGB * 0.7);
  });
  it("no model requires a newer Ollama than minOllamaVersion", () => {
    for (const m of data.models)
      if (m.requiresOllama) expect(cmp(m.requiresOllama, data.minOllamaVersion), m.value).toBeLessThanOrEqual(0);
  });
  it("excludes cloud models", () => {
    for (const m of data.models) expect(m.value).not.toMatch(/cloud/i);
  });
});

function menu(file: string) {
  const text = read(file);
  const entries = [...text.matchAll(/^\s*"([^"|]+)\|[^"]*?Mac (\d+)GB\+\|([\d.]+) GB"/gm)].map((m) => ({
    value: m[1], mem: Number(m[2]), size: Number(m[3]),
  }));
  const def = text.match(/^DEFAULT_MODELS="([^"]+)"/m)?.[1];
  return { entries, def };
}

describe.each(["scripts/spectraverse-install.sh", "scripts/spectraverse-install-mac-native.sh"])(
  "%s model menu is in sync with curated-models.json",
  (file) => {
    const { entries, def } = menu(file);
    it("lists exactly the curated models in order", () => {
      expect(entries.map((e) => e.value)).toEqual(data.models.map((m) => m.value));
    });
    it("matches sizes and minimum memory", () => {
      for (const m of data.models) {
        const e = entries.find((x) => x.value === m.value)!;
        expect(e.size, m.value).toBe(m.sizeGB);
        expect(e.mem, m.value).toBe(m.minMemoryGB);
      }
    });
    it("default model matches", () => expect(def).toBe(data.defaultModel));
  },
);

describe("spectraverse-install.ps1 is in sync", () => {
  const text = read("scripts/spectraverse-install.ps1");
  it("default model matches", () => {
    expect(text.match(/\$SelectedModels = @\("([^"]+)"\)/)?.[1]).toBe(data.defaultModel);
  });
  it("mentions every curated model in the options comment", () => {
    const comment = text.split("\n").filter((l) => l.startsWith("#")).join("\n");
    for (const m of data.models) expect(comment, m.value).toContain(m.value);
  });
});

describe("README is in sync", () => {
  it("mentions the default model label", () => {
    const label = data.models.find((m) => m.value === data.defaultModel)!.label;
    expect(read("README.md")).toContain(label);
  });
  it("mentions every provider", () => {
    const readme = read("README.md");
    for (const p of new Set(data.models.map((m) => m.provider))) expect(readme, p).toContain(p);
  });
});

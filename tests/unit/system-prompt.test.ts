import { describe, it, expect, afterEach, vi } from "vitest";
import {
  SYSTEM_PROMPT_MAX_LENGTH,
  SYSTEM_PROMPT_STORAGE_KEY,
  isSystemPromptEnabled,
  loadSystemPrompt,
  normalizeSystemPrompt,
  saveSystemPrompt,
  withSystemPrompt,
} from "@/lib/chat/system-prompt";

function memStorage(initial: Record<string, string> = {}) {
  const m = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    _m: m,
  };
}

afterEach(() => vi.unstubAllEnvs());

describe("withSystemPrompt", () => {
  const msgs = [{ role: "user" as const, content: "hi" }];
  it("prepends a system message", () => {
    expect(withSystemPrompt(msgs, " Be brief. ")).toEqual([
      { role: "system", content: "Be brief." },
      ...msgs,
    ]);
  });
  it("is a no-op for empty/whitespace prompts and returns the same array", () => {
    expect(withSystemPrompt(msgs, "   ")).toBe(msgs);
  });
  it("does not add a second system message", () => {
    const withSys = [{ role: "system" as const, content: "x" }, ...msgs];
    expect(withSystemPrompt(withSys, "Be brief.")).toBe(withSys);
  });
  it("does not mutate input", () => {
    const copy = JSON.parse(JSON.stringify(msgs));
    withSystemPrompt(msgs, "a");
    expect(msgs).toEqual(copy);
  });
});

describe("storage", () => {
  it("round-trips and trims", () => {
    const s = memStorage();
    expect(saveSystemPrompt("  hello  ", s)).toBe("hello");
    expect(loadSystemPrompt(s)).toBe("hello");
  });
  it("clears the key when saved empty", () => {
    const s = memStorage({ [SYSTEM_PROMPT_STORAGE_KEY]: "x" });
    saveSystemPrompt("   ", s);
    expect(s._m.has(SYSTEM_PROMPT_STORAGE_KEY)).toBe(false);
    expect(loadSystemPrompt(s)).toBe("");
  });
  it("caps length", () => {
    expect(normalizeSystemPrompt("a".repeat(SYSTEM_PROMPT_MAX_LENGTH + 50))).toHaveLength(
      SYSTEM_PROMPT_MAX_LENGTH,
    );
  });
  it("tolerates missing or throwing storage", () => {
    expect(loadSystemPrompt(null)).toBe("");
    expect(saveSystemPrompt("a", null)).toBe("a");
    const bad = {
      getItem: () => { throw new Error("denied"); },
      setItem: () => { throw new Error("denied"); },
      removeItem: () => { throw new Error("denied"); },
    };
    expect(loadSystemPrompt(bad)).toBe("");
    expect(saveSystemPrompt("a", bad)).toBe("a");
  });
});

describe("feature flag", () => {
  it("is off by default and on only for 'true'", () => {
    expect(isSystemPromptEnabled()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_POC_SYSTEM_PROMPT", "true");
    expect(isSystemPromptEnabled()).toBe(true);
    vi.stubEnv("NEXT_PUBLIC_POC_SYSTEM_PROMPT", "1");
    expect(isSystemPromptEnabled()).toBe(false);
  });
});

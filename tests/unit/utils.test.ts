import { describe, it, expect, vi, afterEach } from "vitest";
import { formatBytes, formatRelativeTime } from "@/lib/utils/modelUtils";
import { generateUUID } from "@/lib/utils/uuid";

afterEach(() => vi.useRealTimers());

describe("formatBytes", () => {
  it.each([[0, "0 B"], [1024, "1 KB"], [1536, "1.5 KB"], [1024 ** 3, "1 GB"]])("%s -> %s", (n, s) =>
    expect(formatBytes(n)).toBe(s));
});

describe("formatRelativeTime", () => {
  const at = (ms: number) => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-01-10T00:00:00Z"));
    return new Date(Date.parse("2026-01-10T00:00:00Z") - ms).toISOString();
  };
  it("just now", () => expect(formatRelativeTime(at(5_000))).toBe("just now"));
  it("minutes", () => expect(formatRelativeTime(at(120_000))).toBe("2 minutes ago"));
  it("singular hour", () => expect(formatRelativeTime(at(3_600_000))).toBe("1 hour ago"));
  it("days", () => expect(formatRelativeTime(at(3 * 86_400_000))).toBe("3 days ago"));
});

describe("generateUUID", () => {
  const re = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  it("returns v4 uuid", () => expect(generateUUID()).toMatch(re));
  it("fallback path returns v4 uuid", () => {
    vi.stubGlobal("crypto", { getRandomValues: (a: Uint8Array) => a.fill(0xff) });
    expect(generateUUID()).toMatch(re);
    vi.unstubAllGlobals();
  });
});

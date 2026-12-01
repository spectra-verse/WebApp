import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchOllamaModels } from "@/lib/ollama/client";

afterEach(() => vi.restoreAllMocks());

describe("fetchOllamaModels", () => {
  it("returns the models array from /api/tags", async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ models: [{ name: "gemma4:latest" }] }) });
    vi.stubGlobal("fetch", f);
    expect(await fetchOllamaModels()).toEqual([{ name: "gemma4:latest" }]);
    expect(f).toHaveBeenCalledWith("http://localhost:11434/api/tags");
  });
  it("returns [] when the payload has no models key", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    expect(await fetchOllamaModels()).toEqual([]);
  });
  it("returns [] on HTTP errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    expect(await fetchOllamaModels()).toEqual([]);
  });
  it("returns [] when Ollama is not running (network error)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    expect(await fetchOllamaModels()).toEqual([]);
  });
});

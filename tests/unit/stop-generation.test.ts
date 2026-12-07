import { describe, it, expect, vi, afterEach } from "vitest";
import * as React from "react";
import { createElement } from "react";
(globalThis as unknown as { React: typeof React }).React = React; // components use the classic JSX runtime under vitest
import { renderToStaticMarkup } from "react-dom/server";
import { streamOllamaChat } from "@/lib/ollama/clientOllama";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/lib/actions/createConversation", () => ({ createConversation: vi.fn() }));

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const req = { model: "m", messages: [{ role: "user" as const, content: "hi" }] };

describe("streamOllamaChat abort", () => {
  it("passes the AbortSignal to fetch", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const f = vi.fn().mockResolvedValue({ ok: true, body: { getReader: () => ({ read: async () => ({ done: true }), releaseLock() {} }) } });
    vi.stubGlobal("fetch", f);
    const c = new AbortController();
    await streamOllamaChat("http://localhost:11434", req, () => {}, undefined, c.signal);
    expect(f.mock.calls[0][1].signal).toBe(c.signal);
  });
  it("rejects when aborted mid-stream", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const c = new AbortController();
    const enc = new TextEncoder();
    let n = 0;
    const reader = {
      read: async () => {
        if (n++ === 0) return { done: false, value: enc.encode('{"message":{"content":"a"},"done":false}\n') };
        c.abort();
        throw new DOMException("aborted", "AbortError");
      },
      releaseLock() {},
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, body: { getReader: () => reader } }));
    const chunks: string[] = [];
    await expect(streamOllamaChat("http://x", req, (t) => chunks.push(t), undefined, c.signal)).rejects.toThrow("aborted");
    expect(chunks).toEqual(["a"]);
  });
});

describe("ChatSubmit stop button", () => {
  async function render(props: Record<string, unknown>) {
    const { default: ChatSubmit } = await import("@/components/chat/ChatSubmit");
    return renderToStaticMarkup(createElement(ChatSubmit, { input: "x", selectedModel: "m", ...props }));
  }
  it("shows Stop while streaming when onStop given", async () => {
    const html = await render({ isStreaming: true, onStop: () => {} });
    expect(html).toContain('aria-label="Stop generating"');
  });
  it("shows no Stop when idle", async () => {
    expect(await render({ isStreaming: false, onStop: () => {} })).not.toContain("Stop generating");
  });
  it("shows no Stop without onStop", async () => {
    expect(await render({ isStreaming: true })).not.toContain("Stop generating");
  });
});

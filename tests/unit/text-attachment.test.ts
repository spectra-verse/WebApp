import { describe, it, expect } from "vitest";
import {
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_BYTES,
  buildPromptWithAttachments,
  isAttachEnabled,
  looksBinary,
  validateAttachment,
} from "@/lib/attachments/textAttachment";

describe("text attachment POC", () => {
  it("is disabled unless the flag is exactly 'true'", () => {
    expect(isAttachEnabled(undefined)).toBe(false);
    expect(isAttachEnabled("1")).toBe(false);
    expect(isAttachEnabled("true")).toBe(true);
  });
  it("accepts small text files", () => {
    expect(validateAttachment({ name: "notes.md", size: 100, type: "" })).toEqual({ ok: true });
    expect(validateAttachment({ name: "x", size: 10, type: "text/plain" })).toEqual({ ok: true });
  });
  it("rejects oversized files", () => {
    const r = validateAttachment({ name: "big.txt", size: MAX_ATTACHMENT_BYTES + 1 });
    expect(r.ok).toBe(false);
  });
  it("rejects pdf and images", () => {
    expect(validateAttachment({ name: "a.pdf", size: 1, type: "application/pdf" }).ok).toBe(false);
    expect(validateAttachment({ name: "a.png", size: 1, type: "image/png" }).ok).toBe(false);
  });
  it("limits the number of attachments", () => {
    expect(validateAttachment({ name: "a.txt", size: 1 }, MAX_ATTACHMENTS).ok).toBe(false);
  });
  it("detects binary content", () => {
    expect(looksBinary("abc\u0000def")).toBe(true);
    expect(looksBinary("plain")).toBe(false);
  });
  it("builds a prompt with file blocks before the question", () => {
    const out = buildPromptWithAttachments("Summarize", [{ name: 'a"b.txt', content: "hello" }]);
    expect(out).toBe("<attached_file name=\"a'b.txt\">\nhello\n</attached_file>\n\nSummarize");
  });
  it("returns the prompt unchanged with no attachments", () => {
    expect(buildPromptWithAttachments("hi", [])).toBe("hi");
  });
});

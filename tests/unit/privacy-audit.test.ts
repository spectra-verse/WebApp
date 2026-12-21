import { describe, it, expect } from "vitest";
import { auditEndpoint, auditEndpoints, classifyHost, overallVerdict, STORED_DATA } from "@/lib/privacy/endpointAudit";
import { isPrivacyPanelEnabled } from "@/lib/privacy/flag";

describe("classifyHost", () => {
  it.each([
    ["localhost", "this-computer"],
    ["LOCALHOST", "this-computer"],
    ["127.0.0.1", "this-computer"],
    ["127.1.2.3", "this-computer"],
    ["[::1]", "this-computer"],
    ["10.0.0.5", "local-network"],
    ["172.16.0.1", "local-network"],
    ["172.31.255.1", "local-network"],
    ["172.32.0.1", "internet"],
    ["192.168.1.20", "local-network"],
    ["169.254.1.1", "local-network"],
    ["8.8.8.8", "internet"],
    ["fd12:3456::1", "local-network"],
    ["fe80::1", "local-network"],
    ["2001:db8::1", "internet"],
    ["mypc.local", "local-network"],
    ["ollama.example.com", "internet"],
    ["999.1.1.1", "internet"],
    ["", "invalid"],
  ])("%s -> %s", (host, expected) => expect(classifyHost(host)).toBe(expected));
});

describe("auditEndpoint", () => {
  const base = { id: "x", label: "X", purpose: "p" };
  it("default Ollama URL stays local", () => {
    const a = auditEndpoint({ ...base, url: "http://localhost:11434/v1" });
    expect(a.host).toBe("localhost");
    expect(a.staysLocal).toBe(true);
  });
  it("LAN IP stays local", () => expect(auditEndpoint({ ...base, url: "http://192.168.1.9:11434/v1" }).locality).toBe("local-network"));
  it("remote host leaves the device", () => {
    const a = auditEndpoint({ ...base, url: "https://api.example.com/v1" });
    expect(a.locality).toBe("internet");
    expect(a.staysLocal).toBe(false);
  });
  it("user@host trick is judged by the real host", () =>
    expect(auditEndpoint({ ...base, url: "http://localhost@evil.example.com/v1" }).locality).toBe("internet"));
  it("localhost-lookalike domain is internet", () =>
    expect(auditEndpoint({ ...base, url: "http://localhost.evil.com:11434" }).locality).toBe("internet"));
  it("garbage and non-http schemes are invalid", () => {
    expect(auditEndpoint({ ...base, url: "not a url" }).locality).toBe("invalid");
    expect(auditEndpoint({ ...base, url: "file:///etc/passwd" }).locality).toBe("invalid");
  });
});

describe("overallVerdict", () => {
  const mk = (url: string) => ({ id: url, label: "l", purpose: "p", url });
  it("all local", () => expect(overallVerdict(auditEndpoints([mk("http://localhost:1"), mk("http://10.0.0.2")]))).toBe("all-local"));
  it("one remote", () => expect(overallVerdict(auditEndpoints([mk("http://localhost:1"), mk("https://x.com")]))).toBe("leaves-device"));
  it("invalid -> unknown", () => expect(overallVerdict(auditEndpoints([mk("http://localhost:1"), mk("nope")]))).toBe("unknown"));
  it("empty -> unknown", () => expect(overallVerdict([])).toBe("unknown"));
});

describe("misc", () => {
  it("flag only on exact 'true'", () => {
    expect(isPrivacyPanelEnabled({ NEXT_PUBLIC_POC_PRIVACY_PANEL: "true" })).toBe(true);
    expect(isPrivacyPanelEnabled({ NEXT_PUBLIC_POC_PRIVACY_PANEL: "1" })).toBe(false);
    expect(isPrivacyPanelEnabled({})).toBe(false);
  });
  it("stored-data list covers each table", () => {
    const text = STORED_DATA.map((s) => s.item).join(" ");
    for (const w of ["Conversations", "Messages", "Settings", "Local user ID"]) expect(text).toContain(w);
  });
});

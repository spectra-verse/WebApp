/**
 * POC (P-007): classify the addresses Spectraverse talks to as "this computer",
 * "your local network" or "the internet", so the privacy panel can show the
 * user, from their real settings, where chat data can go.
 * Pure functions only: no network access here.
 */

export type Locality = "this-computer" | "local-network" | "internet" | "invalid";

export interface EndpointInput {
  id: string;
  label: string;
  /** What is sent to this address. */
  purpose: string;
  url: string;
}

export interface EndpointAudit extends EndpointInput {
  host: string;
  locality: Locality;
  /** True only when traffic stays on this computer or the user's own network. */
  staysLocal: boolean;
}

function parseIPv4(host: string): number[] | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  return parts.every((p) => p >= 0 && p <= 255) ? parts : null;
}

export function classifyHost(rawHost: string): Locality {
  const host = rawHost.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return "invalid";
  if (host === "localhost" || host.endsWith(".localhost")) return "this-computer";
  if (host === "::1") return "this-computer";

  const v4 = parseIPv4(host);
  if (v4) {
    const [a, b] = v4;
    if (a === 127 || (a === 0 && v4.every((p) => p === 0))) return "this-computer";
    if (a === 10) return "local-network";
    if (a === 172 && b >= 16 && b <= 31) return "local-network";
    if (a === 192 && b === 168) return "local-network";
    if (a === 169 && b === 254) return "local-network";
    return "internet";
  }

  if (host.includes(":")) {
    // IPv6 literal: unique-local fc00::/7 and link-local fe80::/10 are private.
    if (/^f[cd][0-9a-f]{2}:/.test(host) || /^fe[89ab][0-9a-f]:/.test(host)) return "local-network";
    return "internet";
  }

  // `.local` (mDNS) and `.lan`/`.home.arpa` names are home-network names. Any
  // other hostname could resolve anywhere, so it is treated as the internet.
  if (host.endsWith(".local") || host.endsWith(".lan") || host.endsWith(".home.arpa")) return "local-network";
  return "internet";
}

export function auditEndpoint(input: EndpointInput): EndpointAudit {
  let host = "";
  let locality: Locality = "invalid";
  try {
    const parsed = new URL(input.url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      host = parsed.hostname;
      locality = classifyHost(host);
    }
  } catch {
    // leave as invalid
  }
  return { ...input, host, locality, staysLocal: locality === "this-computer" || locality === "local-network" };
}

export function auditEndpoints(inputs: EndpointInput[]): EndpointAudit[] {
  return inputs.map(auditEndpoint);
}

export type Verdict = "all-local" | "leaves-device" | "unknown";

/** Overall verdict: every address must be local for "all-local". */
export function overallVerdict(audits: EndpointAudit[]): Verdict {
  if (audits.length === 0 || audits.some((a) => a.locality === "invalid")) return "unknown";
  return audits.every((a) => a.staysLocal) ? "all-local" : "leaves-device";
}

export const LOCALITY_LABEL: Record<Locality, string> = {
  "this-computer": "This computer",
  "local-network": "Your local network",
  internet: "The internet",
  invalid: "Not a valid address",
};

/** Plain list of what is stored locally (mirrors db/schema.ts). */
export const STORED_DATA: { item: string; detail: string }[] = [
  { item: "Conversations", detail: "Title, chosen model and timestamps, in your local libSQL database." },
  { item: "Messages", detail: "The text of your prompts and the model's replies, in the same database." },
  { item: "Settings", detail: "Your Ollama address, in the same database." },
  { item: "Local user ID", detail: "A random ID created on first use; kept in this browser's storage and the database. No name or email is required." },
];

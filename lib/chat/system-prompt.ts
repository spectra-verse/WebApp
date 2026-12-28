/**
 * POC (P-012): custom instructions / system prompt.
 * Stored only in the browser's localStorage - never sent anywhere except the
 * user's own Ollama endpoint as a leading `system` message.
 * Gated by NEXT_PUBLIC_POC_SYSTEM_PROMPT=true.
 */
import type { OllamaMessage } from "@/lib/ollama/clientOllama";

export const SYSTEM_PROMPT_STORAGE_KEY = "spectraverse.systemPrompt";
export const SYSTEM_PROMPT_MAX_LENGTH = 4000;

export function isSystemPromptEnabled(): boolean {
  return process.env.NEXT_PUBLIC_POC_SYSTEM_PROMPT === "true";
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function normalizeSystemPrompt(value: string): string {
  return value.trim().slice(0, SYSTEM_PROMPT_MAX_LENGTH);
}

export function loadSystemPrompt(storage: StorageLike | null = defaultStorage()): string {
  if (!storage) return "";
  try {
    return normalizeSystemPrompt(storage.getItem(SYSTEM_PROMPT_STORAGE_KEY) ?? "");
  } catch {
    return "";
  }
}

/** Saves the prompt; an empty value clears it. Returns the stored value. */
export function saveSystemPrompt(
  value: string,
  storage: StorageLike | null = defaultStorage(),
): string {
  const clean = normalizeSystemPrompt(value);
  if (!storage) return clean;
  try {
    if (clean) storage.setItem(SYSTEM_PROMPT_STORAGE_KEY, clean);
    else storage.removeItem(SYSTEM_PROMPT_STORAGE_KEY);
  } catch {
    /* storage unavailable (private mode / quota): keep working without it */
  }
  return clean;
}

/**
 * Returns messages with the custom prompt prepended as a system message.
 * No-op when the prompt is empty or the conversation already starts with a
 * system message. Does not mutate the input.
 */
export function withSystemPrompt(
  messages: OllamaMessage[],
  prompt: string,
): OllamaMessage[] {
  const clean = normalizeSystemPrompt(prompt);
  if (!clean) return messages;
  if (messages[0]?.role === "system") return messages;
  return [{ role: "system", content: clean }, ...messages];
}

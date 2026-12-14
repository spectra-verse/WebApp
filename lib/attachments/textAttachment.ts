/**
 * POC: local-only text file attachments.
 * Files are read in the browser with FileReader/File.text(); nothing is uploaded.
 * The file contents are inlined into the user's prompt sent to the local model.
 */

export const MAX_ATTACHMENT_BYTES = 200 * 1024; // 200 KB per file
export const MAX_ATTACHMENTS = 3;

const TEXT_EXTENSIONS = [
  "txt", "md", "markdown", "csv", "tsv", "json", "log", "xml", "yaml", "yml",
  "html", "css", "js", "ts", "tsx", "jsx", "py", "rb", "go", "rs", "java", "c", "cpp", "h", "sh", "sql",
];

export const ATTACH_ACCEPT = TEXT_EXTENSIONS.map((e) => `.${e}`).join(",");

export interface TextAttachment {
  name: string;
  content: string;
}

export type AttachmentCheck = { ok: true } | { ok: false; reason: string };

export function isAttachEnabled(flag: string | undefined = process.env.NEXT_PUBLIC_POC_ATTACH): boolean {
  return flag === "true";
}

export function validateAttachment(
  file: { name: string; size: number; type?: string },
  existingCount = 0,
): AttachmentCheck {
  if (existingCount >= MAX_ATTACHMENTS) {
    return { ok: false, reason: `You can attach at most ${MAX_ATTACHMENTS} files.` };
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return { ok: false, reason: `${file.name} is larger than ${MAX_ATTACHMENT_BYTES / 1024} KB.` };
  }
  const ext = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";
  const looksText = (file.type ?? "").startsWith("text/") || TEXT_EXTENSIONS.includes(ext);
  if (!looksText) {
    return { ok: false, reason: `${file.name} is not a supported text file (PDF and images are not supported in this POC).` };
  }
  return { ok: true };
}

/** Rejects content with NUL bytes (binary file renamed to .txt). */
export function looksBinary(content: string): boolean {
  return content.includes("\u0000");
}

export function buildPromptWithAttachments(prompt: string, attachments: TextAttachment[]): string {
  if (attachments.length === 0) return prompt;
  const blocks = attachments
    .map((a) => `<attached_file name="${a.name.replace(/"/g, "'")}">\n${a.content}\n</attached_file>`)
    .join("\n\n");
  return `${blocks}\n\n${prompt}`;
}

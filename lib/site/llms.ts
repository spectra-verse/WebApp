import { ROUTES, absoluteUrl } from "./routes";
import { FAQS } from "./faq";

// https://llmstxt.org - a plain Markdown summary for AI search tools.
export function buildLlmsTxt(): string {
  const pages = ROUTES.filter((r) => r.path !== "/")
    .map((r) => `- [${r.title}](${absoluteUrl(r.path)}): ${r.description}`)
    .join("\n");
  const faqs = FAQS.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n");
  return `# Spectraverse

> Spectraverse is a free, open-source (MIT) private AI assistant and coding agent. It runs open-source models through Ollama on the user's own computer (Mac or Windows), so prompts and chat history stay on that computer.

Made by Spectraverse Inc. Source code: https://github.com/spectra-verse/WebApp

## Pages

${pages}

## FAQ

${faqs}
`;
}

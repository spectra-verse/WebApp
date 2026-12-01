import curated from "@/lib/models/curated-models.json";

export type Faq = { question: string; answer: string };

const featured = curated.models
  .slice(0, 5)
  .map((m) => m.label)
  .join(", ");

const smallest = Math.min(...curated.models.map((m) => m.minMemoryGB));

// Plain-text answers so they can be reused in FAQPage structured data.
export const FAQS: Faq[] = [
  {
    question: "What is Spectraverse?",
    answer:
      "Spectraverse is a private AI assistant and coding agent. It runs open-source models through Ollama on your own computer, so your prompts and chat history stay on your machine.",
  },
  {
    question: "Is Spectraverse free?",
    answer:
      "Yes. Spectraverse is free to use and open source under the MIT licence. There is no account and no subscription.",
  },
  {
    question: "What do I need to run it?",
    answer: `A Mac or Windows PC with Docker Desktop installed. Models need memory: the smallest ones we list run on ${smallest} GB, and most general models want 16 GB or more. The Mac native installer uses Metal for GPU acceleration on Apple silicon.`,
  },
  {
    question: "Which models can I use?",
    answer: `Any model you install in Ollama. We keep a curated list of current models that run well on laptops, including ${featured}. See the models page to find one that fits your memory.`,
  },
  {
    question: "Does my data leave my computer?",
    answer:
      "Your messages go from your browser to Ollama on your own computer, and chat history is stored in a database on your own computer. The website at spectraverseinc.com serves the app's code, the same way any website does, but it does not receive your prompts or answers. The privacy page explains how to check this yourself.",
  },
  {
    question: "Does it work offline?",
    answer:
      "Ollama and your models run offline once downloaded. The app's interface is loaded from spectraverseinc.com, so you need a connection to open it.",
  },
  {
    question: "How good are local models compared with ChatGPT or Claude?",
    answer:
      "Local models are smaller than the largest cloud models, so they are weaker on the hardest reasoning and very long tasks. For drafting, summarising, rewriting, Q&A over text you paste in, and everyday coding help, a current 8-30B model on a modern Mac is often enough.",
  },
  {
    question: "Is the source code available?",
    answer:
      "Yes. The code is public on GitHub at github.com/spectra-verse/WebApp under the MIT licence. Issues and pull requests are welcome.",
  },
];

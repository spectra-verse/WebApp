// Single source of truth for the public marketing pages.
// Used by the sitemap, llms.txt, the footer and the tests.

export const SITE_URL = "https://spectraverseinc.com";

export type SiteRoute = {
  path: string;
  title: string; // <title> without the " | Spectraverse" suffix (added by the layout template)
  description: string; // meta description, 70-160 characters
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
  inFooter?: string; // footer link label
};

export const AUDIENCES = ["lawyers", "doctors", "small-business"] as const;
export type AudienceSlug = (typeof AUDIENCES)[number];

export const ROUTES: SiteRoute[] = [
  {
    path: "/",
    title: "Spectraverse: private, local AI on your Mac",
    description:
      "A private AI assistant and coding agent powered by open-source models running on your own Mac. Your conversations never leave your machine.",
    changeFrequency: "weekly",
    priority: 1,
  },
  {
    path: "/download",
    title: "Install on Mac or Windows",
    description:
      "Install Spectraverse on Mac or Windows with one command. Sets up Ollama and a local database, then downloads an open-source model. No account needed.",
    changeFrequency: "monthly",
    priority: 0.9,
    inFooter: "Download",
  },
  {
    path: "/models",
    title: "Which local AI model fits your Mac?",
    description:
      "Pick an open-source model that runs well on your Mac's memory: 8, 16, 24, 32 or 48 GB. Download sizes and what each model is good at.",
    changeFrequency: "weekly",
    priority: 0.8,
    inFooter: "Models",
  },
  {
    path: "/privacy",
    title: "Privacy: where your data goes",
    description:
      "Where your prompts, answers and chat history go when you use Spectraverse, what the website itself can see, and how to check it yourself.",
    changeFrequency: "monthly",
    priority: 0.7,
    inFooter: "Privacy",
  },
  {
    path: "/faq",
    title: "Frequently asked questions",
    description:
      "Answers about Spectraverse: what it is, what it costs, which computers and models it supports, where your data goes and how to get help.",
    changeFrequency: "monthly",
    priority: 0.6,
    inFooter: "FAQ",
  },
  {
    path: "/for/lawyers",
    title: "Private AI for lawyers, on your own Mac",
    description:
      "Draft, summarise and review documents with an AI that runs on your own computer, so client material isn't sent to a cloud AI service.",
    changeFrequency: "monthly",
    priority: 0.6,
  },
  {
    path: "/for/doctors",
    title: "Private AI for clinicians, on your own Mac",
    description:
      "Use an AI assistant for notes, letters and research summaries that runs on your own computer instead of a cloud AI service.",
    changeFrequency: "monthly",
    priority: 0.6,
  },
  {
    path: "/for/small-business",
    title: "Private AI for small businesses",
    description:
      "Write emails, proposals and summaries with a free AI assistant that runs on your own computer. No per-seat fees, no data sent to an AI provider.",
    changeFrequency: "monthly",
    priority: 0.6,
  },
];

export function getRoute(path: string): SiteRoute {
  const r = ROUTES.find((x) => x.path === path);
  if (!r) throw new Error(`Unknown route ${path}`);
  return r;
}

export const absoluteUrl = (path: string) =>
  path === "/" ? SITE_URL : `${SITE_URL}${path}`;

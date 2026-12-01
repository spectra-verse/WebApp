import type { AudienceSlug } from "./routes";

export type Audience = {
  slug: AudienceSlug;
  heading: string;
  intro: string;
  useCases: { title: string; body: string }[];
  caveats: string[];
};

// Keep claims literal: we describe where data goes, never compliance status.
export const AUDIENCE_PAGES: Record<AudienceSlug, Audience> = {
  lawyers: {
    slug: "lawyers",
    heading: "Private AI for lawyers",
    intro:
      "Many firms can't paste client material into a cloud AI tool. Spectraverse runs the model on your own Mac, so the text you work with is processed on your computer and isn't sent to an AI provider.",
    useCases: [
      { title: "First drafts", body: "Draft letters, engagement emails and clause variations from your notes, then edit them yourself." },
      { title: "Summaries", body: "Paste a long document or email thread and ask for the key points, dates and open questions." },
      { title: "Plain-English rewrites", body: "Turn a dense paragraph into wording a client can follow." },
      { title: "Checklists", body: "Ask for a checklist of issues to review, as a starting point for your own analysis." },
    ],
    caveats: [
      "AI output can be wrong. Check every citation, fact and conclusion before relying on it.",
      "Running locally helps you keep material on your machine. It is not, by itself, a substitute for your firm's confidentiality and data-handling policies. Check with whoever owns those policies.",
      "Spectraverse does not currently search case law or legal databases.",
    ],
  },
  doctors: {
    slug: "doctors",
    heading: "Private AI for clinicians",
    intro:
      "Spectraverse runs open-source AI models on your own computer. Text you type is processed on that computer and isn't sent to an AI provider, which makes it easier to keep sensitive material under your control.",
    useCases: [
      { title: "Letters and paperwork", body: "Draft referral letters, patient information sheets and admin emails from your notes." },
      { title: "Research summaries", body: "Paste the text of an article and ask for the methods, findings and limitations in plain language." },
      { title: "Explaining things simply", body: "Rewrite an explanation at a reading level that suits the patient." },
      { title: "Study and teaching", body: "Generate practice questions or outlines for teaching sessions." },
    ],
    caveats: [
      "Spectraverse is not a medical device and must not be used for diagnosis or treatment decisions. AI output can be wrong; you remain responsible for clinical judgement.",
      "Running locally does not make a tool HIPAA, GDPR or NHS compliant on its own. Compliance depends on your organisation's policies, device security and agreements. Ask your compliance or information-governance lead before using it with patient data.",
    ],
  },
  "small-business": {
    slug: "small-business",
    heading: "Private AI for small businesses",
    intro:
      "Spectraverse is a free AI assistant that runs on your own computer. There are no per-seat subscriptions, and your customer emails, prices and plans aren't sent to an AI provider.",
    useCases: [
      { title: "Emails and replies", body: "Draft replies to customers and suppliers in your own tone, then edit and send them yourself." },
      { title: "Proposals and quotes", body: "Turn bullet points into a clear proposal or job description." },
      { title: "Marketing copy", body: "Write product descriptions, social posts and newsletter drafts." },
      { title: "Making sense of documents", body: "Paste a contract, policy or report and ask for the main points in plain English." },
    ],
    caveats: [
      "You need a reasonably recent computer: 16 GB of memory or more gives the best results with general models.",
      "Local models are smaller than the biggest cloud models. They handle everyday writing well but can struggle with very long or complex tasks.",
      "AI can make mistakes. Check figures, names and anything legal before sending.",
    ],
  },
};

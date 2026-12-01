import { SITE_URL, absoluteUrl } from "./routes";
import type { Faq } from "./faq";

// schema.org JSON-LD builders. Only facts that are true today.
export const SAME_AS = [
  "https://github.com/spectra-verse/WebApp",
  "https://www.linkedin.com/in/sucharu-gupta-b66980387/",
];

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Spectraverse Inc.",
    url: SITE_URL,
    logo: `${SITE_URL}/logo_1.png`,
    sameAs: SAME_AS,
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Spectraverse",
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function softwareApplicationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Spectraverse",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "macOS, Windows",
    url: SITE_URL,
    downloadUrl: absoluteUrl("/download"),
    license: "https://opensource.org/licenses/MIT",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": `${SITE_URL}/#organization` },
    description:
      "A private AI assistant and coding agent that runs open-source models through Ollama on your own computer.",
  };
}

export function faqPageLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

// Safe for embedding in <script type="application/ld+json">.
export function serializeLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

import type { Metadata } from "next";
import PageShell from "@/components/marketing/PageShell";
import { getRoute } from "@/lib/site/routes";
import { FAQS } from "@/lib/site/faq";
import { faqPageLd } from "@/lib/site/structured-data";

const route = getRoute("/faq");

export const metadata: Metadata = {
  title: route.title,
  description: route.description,
  alternates: { canonical: route.path },
};

export default function FaqPage() {
  return (
    <PageShell
      path={route.path}
      crumb="FAQ"
      heading="Frequently asked questions"
      jsonLd={[faqPageLd(FAQS)]}
    >
      {FAQS.map((f) => (
        <section key={f.question}>
          <h2>{f.question}</h2>
          <p>{f.answer}</p>
        </section>
      ))}
    </PageShell>
  );
}

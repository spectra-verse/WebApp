import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/marketing/PageShell";
import { AUDIENCES, getRoute, type AudienceSlug } from "@/lib/site/routes";
import { AUDIENCE_PAGES } from "@/lib/site/audiences";

export const dynamicParams = false;

export function generateStaticParams() {
  return AUDIENCES.map((slug) => ({ slug }));
}

type Params = { params: Promise<{ slug: string }> };

const isAudience = (s: string): s is AudienceSlug => (AUDIENCES as readonly string[]).includes(s);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  if (!isAudience(slug)) return {};
  const route = getRoute(`/for/${slug}`);
  return { title: route.title, description: route.description, alternates: { canonical: route.path } };
}

export default async function AudiencePage({ params }: Params) {
  const { slug } = await params;
  if (!isAudience(slug)) notFound();
  const page = AUDIENCE_PAGES[slug];
  return (
    <PageShell path={`/for/${slug}`} crumb={page.heading} heading={page.heading} intro={page.intro}>
      <h2>What you can use it for</h2>
      {page.useCases.map((u) => (
        <section key={u.title}>
          <h3>{u.title}</h3>
          <p>{u.body}</p>
        </section>
      ))}

      <h2>How it keeps your work on your computer</h2>
      <p>
        Spectraverse sends your messages from your browser to Ollama on your own computer and stores chat history in a
        local database. <Link href="/privacy">See exactly where your data goes and how to check it</Link>.
      </p>

      <h2>Before you rely on it</h2>
      <ul>
        {page.caveats.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>

      <h2>Getting started</h2>
      <p>
        Spectraverse is free and open source. <Link href="/models">Check which model fits your computer</Link>, then{" "}
        <Link href="/download">run the installer</Link>.
      </p>
    </PageShell>
  );
}

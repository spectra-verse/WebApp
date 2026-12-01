import Link from "next/link";
import Navigation from "@/app/components/ui/Navigation";
import FooterSection from "@/components/footer";
import JsonLd from "./JsonLd";
import { breadcrumbLd } from "@/lib/site/structured-data";

type Props = {
  path: string;
  crumb: string;
  heading: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
  jsonLd?: unknown[];
};

/** Shared layout for the public marketing pages. */
export default function PageShell({ path, crumb, heading, intro, children, jsonLd = [] }: Props) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: crumb, path },
  ];
  return (
    <>
      <Navigation />
      <main id="main" className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <nav aria-label="Breadcrumb" className="text-muted-foreground mb-6 text-sm">
          <ol className="flex gap-2">
            <li>
              <Link href="/" className="hover:text-foreground">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{crumb}</li>
          </ol>
        </nav>
        <h1 className="text-balance text-4xl font-semibold md:text-5xl">{heading}</h1>
        {intro ? <div className="text-muted-foreground mt-6 text-lg leading-relaxed">{intro}</div> : null}
        <div className="mt-10 space-y-5 leading-relaxed [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_code]:rounded [&_code]:bg-foreground/10 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">{children}</div>
        <div className="mt-16 flex flex-wrap gap-3">
          <Link
            href="/download"
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"
          >
            Install Spectraverse
          </Link>
          <Link
            href="/models"
            className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-foreground/5"
          >
            Find a model for your computer
          </Link>
        </div>
      </main>
      <FooterSection />
      {[breadcrumbLd(crumbs), ...jsonLd].map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
    </>
  );
}

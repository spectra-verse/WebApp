import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/marketing/PageShell";
import { getRoute } from "@/lib/site/routes";
import { modelsByMemory, MODELS_UPDATED } from "@/lib/site/models";

const route = getRoute("/models");

export const metadata: Metadata = {
  title: route.title,
  description: route.description,
  alternates: { canonical: route.path },
};

export default function ModelsPage() {
  const tiers = modelsByMemory();
  return (
    <PageShell
      path={route.path}
      crumb="Models"
      heading="Which local AI model fits your Mac?"
      intro={
        <>
          The main limit on which model you can run is your computer&apos;s memory (RAM). On a Mac, find it under
          Apple menu → About This Mac. On Windows, Settings → System → About. Then pick a model from the row that
          matches or is below your memory.
        </>
      }
    >
      <p>
        A rule of thumb we use: the model&apos;s download should fit in roughly 70% of your memory, leaving room for
        your other apps. Bigger models are usually smarter but slower. List updated {MODELS_UPDATED}.
      </p>

      {tiers.map((tier) => (
        <section key={tier.memoryGB} aria-labelledby={`tier-${tier.memoryGB}`}>
          <h2 id={`tier-${tier.memoryGB}`}>{tier.memoryGB} GB memory or more</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th scope="col" className="py-2 pr-4">Model</th>
                  <th scope="col" className="py-2 pr-4">Made by</th>
                  <th scope="col" className="py-2 pr-4">Good for</th>
                  <th scope="col" className="py-2 pr-4">Download</th>
                  <th scope="col" className="py-2">Install name</th>
                </tr>
              </thead>
              <tbody>
                {tier.models.map((m) => (
                  <tr key={m.value} className="border-b border-dashed">
                    <td className="py-2 pr-4 font-medium">{m.label}</td>
                    <td className="py-2 pr-4">{m.provider}</td>
                    <td className="py-2 pr-4">
                      {m.category}
                      {m.capabilities.length ? ` · ${m.capabilities.join(", ")}` : ""}
                    </td>
                    <td className="py-2 pr-4">{m.sizeGB} GB</td>
                    <td className="py-2"><code>{m.value}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <h2>What the labels mean</h2>
      <ul>
        <li><strong>vision</strong>: can read images you attach.</li>
        <li><strong>tools</strong>: can call tools, which coding agents need.</li>
        <li><strong>thinking</strong>: can reason step by step before answering. Slower, often more accurate.</li>
      </ul>

      <h2>How to install one</h2>
      <p>
        In Spectraverse, go to Settings → Install New Models. If you installed Ollama natively, you can also run{" "}
        <code>ollama pull</code> followed by the install name in a terminal. New to Spectraverse?{" "}
        <Link href="/download">Start with the installer</Link>.
      </p>
    </PageShell>
  );
}

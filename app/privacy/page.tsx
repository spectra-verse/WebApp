import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/marketing/PageShell";
import { getRoute } from "@/lib/site/routes";

const route = getRoute("/privacy");

export const metadata: Metadata = {
  title: route.title,
  description: route.description,
  alternates: { canonical: route.path },
};

export default function PrivacyPage() {
  return (
    <PageShell
      path={route.path}
      crumb="Privacy"
      heading="Where your data goes"
      intro="Spectraverse is built so the AI work happens on your computer. Here is exactly what goes where, and how to check it yourself rather than taking our word for it."
    >
      <h2>Your prompts and answers</h2>
      <p>
        When you send a message, your browser sends it directly to Ollama running on your own computer (by default{" "}
        <code>http://localhost:11434</code>). The model runs there and streams the answer back to your browser. Your
        messages are not sent to spectraverseinc.com or to an AI provider.
      </p>

      <h2>Your chat history</h2>
      <p>
        Conversations are saved in a local database (libSQL) that the installer runs in Docker on your computer, at{" "}
        <code>http://localhost:8190</code>. You can export them to JSON or Excel, or delete them, from Settings.
      </p>

      <h2>What the website can see</h2>
      <p>
        The app&apos;s interface is a web page served from spectraverseinc.com, which is hosted on Google Cloud. Like
        any website, the server receives standard request information when your browser loads the page, such as your
        IP address and browser type. It does not receive what you type into the chat. There is no sign-in, and the
        site has no analytics or advertising scripts.
      </p>
      <p>
        Spectraverse creates a random local user ID the first time you open it and keeps it in your browser&apos;s
        storage. It is used to organise your chats in your local database.
      </p>

      <h2>Model downloads</h2>
      <p>
        When you install a model, Ollama downloads it from Ollama&apos;s model registry. After that the model runs
        without contacting anyone.
      </p>

      <h2>Check it yourself</h2>
      <ol>
        <li>Open Spectraverse in Chrome, Edge or Firefox and open Developer Tools (Network tab).</li>
        <li>Send a chat message.</li>
        <li>
          Look at the requests: the chat goes to <code>localhost:11434</code> and history to{" "}
          <code>localhost:8190</code>. Nothing containing your message goes to another address.
        </li>
      </ol>
      <p>
        The code is open source, so you can also read it:{" "}
        <a href="https://github.com/spectra-verse/WebApp">github.com/spectra-verse/WebApp</a>. If you find something
        that contradicts this page, please <a href="https://github.com/spectra-verse/WebApp/issues">open an issue</a>.
      </p>

      <h2>Limits worth knowing</h2>
      <ul>
        <li>
          Anything that can access your computer, such as other software or other people using it, may be able to
          access your local chat history. Use your operating system&apos;s disk encryption and a screen lock.
        </li>
        <li>
          If you point Spectraverse at an Ollama server on another machine (Settings → Ollama URL), your messages go
          to that machine instead.
        </li>
      </ul>
      <p>
        Questions? See the <Link href="/faq">FAQ</Link>.
      </p>
    </PageShell>
  );
}

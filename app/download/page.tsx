import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/marketing/PageShell";
import InstallCommand from "@/components/InstallCommand";
import { getRoute } from "@/lib/site/routes";
import { softwareApplicationLd } from "@/lib/site/structured-data";
import { DEFAULT_MODEL } from "@/lib/site/models";

const route = getRoute("/download");

export const metadata: Metadata = {
  title: route.title,
  description: route.description,
  alternates: { canonical: route.path },
};

export default function DownloadPage() {
  return (
    <PageShell
      path={route.path}
      crumb="Download"
      heading="Install Spectraverse"
      intro="One command sets up everything Spectraverse needs on your computer. It takes a few minutes, most of which is downloading a model. No account needed."
      jsonLd={[softwareApplicationLd()]}
    >
      <h2>What the installer sets up</h2>
      <ul>
        <li>
          <strong>Ollama</strong>, the open-source runtime that runs AI models on your computer. On a Mac you can
          install it natively (uses the GPU through Metal) or in Docker.
        </li>
        <li>
          <strong>A local database</strong> (libSQL, in Docker) that stores your conversations on your computer.
        </li>
        <li>
          <strong>A model</strong>. {DEFAULT_MODEL ? `${DEFAULT_MODEL.label} (about ${DEFAULT_MODEL.sizeGB} GB) is the default.` : null}{" "}
          The Mac installers let you choose others. <Link href="/models">Which model fits your computer?</Link>
        </li>
      </ul>

      <h2>Before you start</h2>
      <ul>
        <li>
          Install <a href="https://www.docker.com/get-started/" rel="noopener noreferrer">Docker Desktop</a> and make
          sure it is running.
        </li>
        <li>Have enough free disk space for the model you want (see the download sizes on the models page).</li>
      </ul>

      <h2>Run the installer</h2>
      <p>Pick your system below, copy the command and paste it into Terminal (Mac) or PowerShell (Windows).</p>
      <InstallCommand />

      <h2>Read the script first</h2>
      <p>
        It&apos;s good practice to read any script before you pipe it into your shell. The installers are short and
        public:
      </p>
      <ul>
        <li>
          <a href="https://github.com/spectra-verse/WebApp/blob/main/scripts/spectraverse-install-mac-native.sh">Mac, native Ollama</a>
        </li>
        <li>
          <a href="https://github.com/spectra-verse/WebApp/blob/main/scripts/spectraverse-install.sh">Mac and Linux, Docker</a>
        </li>
        <li>
          <a href="https://github.com/spectra-verse/WebApp/blob/main/scripts/spectraverse-install.ps1">Windows, Docker</a>
        </li>
      </ul>

      <h2>After installing</h2>
      <p>
        Open <Link href="/chat">Chat</Link>, pick a model and start typing. To install more models later, go to
        Settings → Install New Models. If something goes wrong,{" "}
        <a href="https://github.com/spectra-verse/WebApp/issues">open an issue on GitHub</a>.
      </p>
    </PageShell>
  );
}

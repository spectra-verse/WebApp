"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, ShieldAlert, ShieldQuestion } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getUserSettings } from "@/lib/actions/getUserSettings";
import { getLibSQLUrl } from "@/lib/client-db";
import {
  LOCALITY_LABEL,
  STORED_DATA,
  auditEndpoints,
  overallVerdict,
  type EndpointAudit,
} from "@/lib/privacy/endpointAudit";

const DEFAULT_OLLAMA = "http://localhost:11434/v1";

export default function PrivacyPanel() {
  const [audits, setAudits] = useState<EndpointAudit[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      let ollamaUrl = DEFAULT_OLLAMA;
      try {
        ollamaUrl = (await getUserSettings()).ollamaUrl;
      } catch {
        // database unreachable: show the default address
      }
      const result = auditEndpoints([
        { id: "ollama", label: "AI model (Ollama)", purpose: "Your prompts and the model's replies", url: ollamaUrl },
        { id: "db", label: "Chat history database", purpose: "Saved conversations and settings", url: getLibSQLUrl() },
      ]);
      if (!cancelled) setAudits(result);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const verdict = audits ? overallVerdict(audits) : null;

  return (
    <div className="space-y-6" data-testid="privacy-panel">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {verdict === "all-local" && <ShieldCheck className="w-5 h-5 text-green-600" />}
            {verdict === "leaves-device" && <ShieldAlert className="w-5 h-5 text-amber-600" />}
            {(verdict === "unknown" || verdict === null) && <ShieldQuestion className="w-5 h-5" />}
            Where your chat data goes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {audits === null && <p className="text-sm text-muted-foreground">Checking your settings...</p>}
          {verdict === "all-local" && (
            <p className="text-sm">Based on your current settings, chats and history are sent only to this computer or your own network.</p>
          )}
          {verdict === "leaves-device" && (
            <p className="text-sm">At least one address below is on the internet. Anything sent there leaves your network.</p>
          )}
          {verdict === "unknown" && <p className="text-sm">One address could not be read, so this cannot be confirmed.</p>}
          <ul className="space-y-3">
            {audits?.map((a) => (
              <li key={a.id} className="rounded-lg border p-3 text-sm">
                <div className="font-medium">{a.label}</div>
                <div className="text-muted-foreground">{a.purpose}</div>
                <div className="font-mono break-all">{a.url}</div>
                <div>{LOCALITY_LABEL[a.locality]}</div>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            This checks the address text only; it is not a network monitor. To verify, open your browser&apos;s Network tab and send a message.
            A hostname such as a custom domain is counted as the internet because it could point anywhere.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What is stored</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {STORED_DATA.map((s) => (
              <li key={s.item}>
                <span className="font-medium">{s.item}:</span> {s.detail}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

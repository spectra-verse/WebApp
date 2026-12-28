"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  SYSTEM_PROMPT_MAX_LENGTH,
  isSystemPromptEnabled,
  loadSystemPrompt,
  saveSystemPrompt,
} from "@/lib/chat/system-prompt";

/** POC (P-012). Renders nothing unless NEXT_PUBLIC_POC_SYSTEM_PROMPT=true. */
export default function SystemPromptSettings() {
  const enabled = isSystemPromptEnabled();
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (enabled) setValue(loadSystemPrompt());
  }, [enabled]);

  if (!enabled) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Custom instructions (preview)</CardTitle>
        <CardDescription>
          Sent to your own Ollama as a system message at the start of every chat.
          Stored only in this browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <textarea
          aria-label="Custom instructions"
          className="w-full min-h-32 rounded-md border bg-background p-3 text-sm"
          maxLength={SYSTEM_PROMPT_MAX_LENGTH}
          placeholder="e.g. Answer concisely. I work in legal compliance; flag anything that needs a lawyer."
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
          }}
        />
        <div className="flex items-center gap-3">
          <Button
            onClick={() => {
              setValue(saveSystemPrompt(value));
              setSaved(true);
            }}
          >
            Save
          </Button>
          <span className="text-xs text-muted-foreground">
            {value.length}/{SYSTEM_PROMPT_MAX_LENGTH}
            {saved ? " - saved" : ""}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

"use client";
import { useRef } from "react";
import { Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ATTACH_ACCEPT,
  TextAttachment,
  looksBinary,
  validateAttachment,
} from "@/lib/attachments/textAttachment";

interface Props {
  attachments: TextAttachment[];
  onChange: (next: TextAttachment[]) => void;
  onError: (message: string | null) => void;
  disabled?: boolean;
}

/** POC: attach small text files; they are read locally in the browser only. */
export default function AttachTextFiles({ attachments, onChange, onError, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    let next = [...attachments];
    onError(null);
    for (const file of files) {
      const check = validateAttachment(file, next.length);
      if (check.ok === false) {
        onError(check.reason);
        break;
      }
      const content = await file.text();
      if (looksBinary(content)) {
        onError(`${file.name} looks like a binary file.`);
        break;
      }
      next = [...next, { name: file.name, content }];
    }
    onChange(next);
  }

  return (
    <div className="flex flex-wrap items-center gap-2 mb-2" data-testid="attach-text-files">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ATTACH_ACCEPT}
        className="hidden"
        onChange={onFiles}
      />
      <Button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="bg-stone-300 text-black rounded-sm disabled:opacity-50"
      >
        <Paperclip size={20} />
        Attach text file
      </Button>
      {attachments.map((a) => (
        <span key={a.name} className="inline-flex items-center gap-1 rounded-sm bg-muted px-2 py-1 text-sm">
          {a.name}
          <button
            type="button"
            aria-label={`Remove ${a.name}`}
            onClick={() => onChange(attachments.filter((x) => x.name !== a.name))}
          >
            <X size={14} />
          </button>
        </span>
      ))}
    </div>
  );
}

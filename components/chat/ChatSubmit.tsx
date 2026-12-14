"use client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createConversation } from "@/lib/actions/createConversation";
import { ChatRequestOptions } from "ai";
import { Loader, SendHorizontal, Paperclip, ImageDown } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import AttachTextFiles from "./AttachTextFiles";
import {
  TextAttachment,
  buildPromptWithAttachments,
  isAttachEnabled,
} from "@/lib/attachments/textAttachment";
import { useRouter } from "next/navigation";

interface ChatSubmitProps {
  handleInputChange?: (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>,
  ) => void;
  input: string;
  selectedModel?: string;
  isStreaming?: boolean;
  isNewChat?: boolean;
  handleSubmit?: (
    e: React.FormEvent<HTMLFormElement>,
    chatRequestOptions?: ChatRequestOptions,
  ) => void;
  /** POC (NEXT_PUBLIC_POC_ATTACH): send a prompt that already includes attached file text. */
  sendWithAttachments?: (content: string) => void;
  clearInput?: () => void;
}

export default function ChatSubmit({
  input,
  handleInputChange,
  isStreaming = false,
  isNewChat = false,
  selectedModel,
  handleSubmit,
  sendWithAttachments,
  clearInput,
}: ChatSubmitProps) {
  const attachEnabled = isAttachEnabled() && !isNewChat && !!sendWithAttachments;
  const [attachments, setAttachments] = useState<TextAttachment[]>([]);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedModel || !input) {
      return;
    }

    if (isNewChat && selectedModel) {
      startTransition(async () => {
        const result = await createConversation(input, selectedModel);
        router.push(
          `/conversations/${result.conversationId}?q=${result.encodedMessage}&model=${result.model}`
        );
      });
    } else if (attachEnabled && attachments.length > 0 && sendWithAttachments) {
      sendWithAttachments(buildPromptWithAttachments(input, attachments));
      setAttachments([]);
      clearInput?.();
    } else if (handleSubmit) {
      handleSubmit(e);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-auto relative">
      {attachEnabled && (
        <>
          <AttachTextFiles
            attachments={attachments}
            onChange={setAttachments}
            onError={setAttachError}
            disabled={pending || isStreaming}
          />
          {attachError && <p className="text-sm text-red-600 mb-2">{attachError}</p>}
        </>
      )}
      <div className="relative">
        <Textarea
          rows={6}
          className="w-full text-lg bg-background p-6"
          placeholder="Ask anything...."
          onKeyDown={handleKeyDown}
          disabled={pending}
          name="message"
          value={input}
          onChange={handleInputChange}
        />
        {pending && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <Loader className="h-6 w-6 animate-spin" />
          </div>
        )}
      </div>
      <Button
        type="submit"
        size="icon"
        disabled={pending || !input || !selectedModel || isStreaming}
        className="absolute top-4/5 transform -translate-y-1/2 right-4 rounded-sm disabled:opacity-50"
      >
        <SendHorizontal size={24} />
      </Button>
      <Button
        type="button"
        disabled={pending || !selectedModel || isStreaming}
        className="bg-stone-300 text-black absolute top-4/5 transform -translate-y-1/3 left-4 rounded-sm disabled:opacity-50"
      >
        <Paperclip size={24} />
        Attach
      </Button>
      <Button
        type="submit"
        disabled={pending || !selectedModel || isStreaming}
        className="bg-stone-300 text-foreground absolute top-4/5 transform -translate-y-1/3 left-30 rounded-sm disabled:opacity-50"
      >
        <ImageDown size={24} />
        Upload
      </Button>
    </form>
  );
}

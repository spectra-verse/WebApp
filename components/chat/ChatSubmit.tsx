"use client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createConversation } from "@/lib/actions/createConversation";
import { ChatRequestOptions } from "ai";
import { Loader, SendHorizontal, Square, Paperclip, ImageDown } from "lucide-react";
import { useRef, useTransition } from "react";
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
  /** When provided, a Stop button replaces Send while streaming. */
  onStop?: () => void;
  handleSubmit?: (
    e: React.FormEvent<HTMLFormElement>,
    chatRequestOptions?: ChatRequestOptions,
  ) => void;
}

export default function ChatSubmit({
  input,
  handleInputChange,
  isStreaming = false,
  isNewChat = false,
  selectedModel,
  handleSubmit,
  onStop,
}: ChatSubmitProps) {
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
    } else if (handleSubmit) {
      handleSubmit(e);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-auto relative">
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
      {isStreaming && onStop ? (
        <Button
          type="button"
          size="icon"
          aria-label="Stop generating"
          onClick={onStop}
          className="absolute top-4/5 transform -translate-y-1/2 right-4 rounded-sm"
        >
          <Square size={20} />
        </Button>
      ) : (
      <Button
        type="submit"
        size="icon"
        disabled={pending || !input || !selectedModel || isStreaming}
        className="absolute top-4/5 transform -translate-y-1/2 right-4 rounded-sm disabled:opacity-50"
      >
        <SendHorizontal size={24} />
      </Button>
      )}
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

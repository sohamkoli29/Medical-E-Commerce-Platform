"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useMutation } from "@tanstack/react-query";
import { MessageCircleHeart, SendHorizontal, Siren, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  urgent?: boolean;
}

interface ChatReply {
  reply: string;
  urgent: boolean;
  disclaimer: string;
  suggestions: { id: string; name: string; slug: string }[];
}

const STARTERS = ["What helps with acidity?", "Something for a blocked nose", "Vitamins for tiredness"];
const HIDDEN_ON = ["/checkout", "/admin"];

/**
 * Scaffold for the AI Health Assistant. The panel, conversation state and API call are real;
 * the server currently returns a placeholder (see server/src/services/ai.service.ts).
 */
export function HealthAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [disclaimer, setDisclaimer] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const send = useMutation({
    mutationFn: (message: string) =>
      api<ChatReply>("/ai/chat", {
        method: "POST",
        body: { message, history: messages.slice(-10).map(({ role, content }) => ({ role, content })) },
      }),
    onSuccess: (data) => {
      setMessages((m) => [...m, { role: "assistant", content: data.reply, urgent: data.urgent }]);
      setDisclaimer(data.disclaimer);
    },
    onError: (err) =>
      setMessages((m) => [
        ...m,
        { role: "assistant", content: err instanceof ApiClientError ? err.message : "The assistant isn't reachable right now." },
      ]),
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, send.isPending]);

  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const submit = (text: string) => {
    const message = text.trim();
    if (!message || send.isPending) return;
    setMessages((m) => [...m, { role: "user", content: message }]);
    setInput("");
    send.mutate(message);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex h-14 items-center gap-2 rounded-pill bg-chemist pr-5 pl-4 font-semibold text-white shadow-[0_8px_24px_-8px_rgb(10_108_191/0.6)] transition-transform hover:-translate-y-0.5 data-[state=open]:hidden md:bottom-6"
          aria-label="Open AI Health Assistant (Beta, coming soon)"
        >
          <MessageCircleHeart className="size-6" aria-hidden />
          <span className="hidden sm:inline">Ask Dawa</span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/30 md:bg-transparent" />
        <Dialog.Content
          className={cn(
            "fixed z-50 flex flex-col bg-chalk shadow-2xl",
            "inset-0 md:inset-auto md:right-6 md:bottom-6 md:h-[min(36rem,calc(100dvh-3rem))] md:w-[24rem] md:rounded-sheet md:border md:border-foil",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-4",
          )}
        >
          <header className="flex items-start gap-3 border-b border-foil bg-card px-4 py-3 md:rounded-t-sheet">
            <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-pill bg-chemist-tint text-chemist" aria-hidden>
              <MessageCircleHeart className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <Dialog.Title className="font-display text-lg leading-tight font-bold">AI Health Assistant</Dialog.Title>
              <Dialog.Description className="text-sm text-ink-soft">
                <span className="mr-1.5 inline-block rounded-pill bg-calamine px-2 py-0.5 text-xs font-bold text-ink">
                  Beta — coming soon
                </span>
                Suggests over-the-counter items only
              </Dialog.Description>
            </div>
            <Dialog.Close className="tap -mr-2 grid place-items-center rounded-pill hover:bg-muted" aria-label="Close assistant">
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.length === 0 ? (
              <div className="flex flex-col gap-4">
                <p>
                  Describe a common, mild symptom and I&apos;ll point you to over-the-counter products from this shop. I
                  can&apos;t diagnose, and I never suggest prescription medicines.
                </p>
                <div className="flex flex-col items-start gap-2">
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => submit(s)}
                      className="tap rounded-pill border border-input bg-card px-4 text-left text-sm font-bold hover:border-chemist hover:text-chemist"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {messages.map((m, i) => (
                  <li key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                    <p
                      className={cn(
                        "max-w-[85%] rounded-label px-3.5 py-2.5 text-[0.95rem]",
                        m.role === "user" && "bg-chemist text-white",
                        m.role === "assistant" && !m.urgent && "border border-foil bg-card",
                        m.urgent && "border border-rx/40 bg-rx-tint",
                      )}
                    >
                      {m.urgent && (
                        <span className="mb-1 flex items-center gap-1.5 font-bold text-rx">
                          <Siren className="size-4" aria-hidden /> Get help now
                        </span>
                      )}
                      <span className="sr-only">{m.role === "user" ? "You said: " : "Assistant: "}</span>
                      {m.content}
                    </p>
                  </li>
                ))}
                {send.isPending && (
                  <li className="flex" role="status">
                    <span className="rounded-label border border-foil bg-card px-3.5 py-2.5 text-ink-soft">Thinking…</span>
                  </li>
                )}
              </ul>
            )}
            <div ref={endRef} />
          </div>

          <footer className="flex flex-col gap-2 border-t border-foil bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:rounded-b-sheet">
            <p className="text-xs text-ink-soft">
              {disclaimer ??
                "General information only, not medical advice. See a doctor for severe, lasting or recurring symptoms. In an emergency, call 112."}
            </p>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                submit(input);
              }}
            >
              <label htmlFor="assistant-input" className="sr-only">
                Your question
              </label>
              <input
                id="assistant-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Describe a mild symptom"
                autoComplete="off"
                className="h-12 min-w-0 flex-1 rounded-pill border border-input bg-chalk px-4 text-body focus-visible:border-chemist focus-visible:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || send.isPending}
                className="tap grid size-12 shrink-0 place-items-center rounded-pill bg-chemist text-white disabled:opacity-40"
                aria-label="Send"
              >
                <SendHorizontal className="size-5" aria-hidden />
              </button>
            </form>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

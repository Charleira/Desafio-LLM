"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as ScrollArea from "@radix-ui/react-scroll-area";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useChat } from "@/hooks/useChat";
import { capitalize } from "@/lib/utils";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import type { Pokemon } from "@/types/pokemon";

interface ChatPanelProps {
  pokemon: Pokemon;
}

const SUGGESTIONS = [
  "Quais sao as fraquezas deste Pokemon?",
  "Monte uma estrategia de batalha competitiva.",
  "Conte uma curiosidade marcante sobre ele.",
];

const triggerClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const overlayClass =
  "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0";

const contentClass =
  "fixed left-1/2 top-1/2 z-50 flex h-[85vh] w-[95vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950";

export function ChatPanel({ pokemon }: ChatPanelProps) {
  const [open, setOpen] = useState(false);
  const { messages, sendMessage, retry, clear, isLoading, error } = useChat({
    pokemon,
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const prettyName = capitalize(pokemon.name);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className={triggerClass}>
        Perguntar a IA sobre {prettyName}
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className={overlayClass} />
        <Dialog.Content className={contentClass}>
          <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
            <div>
              <Dialog.Title className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                Conversar sobre {prettyName}
              </Dialog.Title>
              <VisuallyHidden asChild>
                <Dialog.Description>
                  Faca perguntas sobre {prettyName} para uma IA especialista em
                  Pokemon.
                </Dialog.Description>
              </VisuallyHidden>
            </div>
            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={clear}
                  className="rounded-lg px-2 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                >
                  Limpar conversa
                </button>
              )}
              <Dialog.Close
                aria-label="Fechar"
                className="rounded-lg px-2 py-1 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                Fechar
              </Dialog.Close>
            </div>
          </header>

          <ScrollArea.Root className="flex-1 overflow-hidden">
            <ScrollArea.Viewport
              ref={scrollRef}
              className="h-full w-full px-5 py-4"
            >
              {messages.length === 0 && !isLoading ? (
                <EmptyState onPick={sendMessage} />
              ) : (
                <ul className="flex flex-col gap-3">
                  {messages.map((message) => (
                    <li key={message.id}>
                      <ChatMessage message={message} />
                    </li>
                  ))}
                  {isLoading && <TypingIndicator />}
                </ul>
              )}

              {error && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={retry}
                    className="rounded-md bg-red-600 px-2 py-1 text-xs font-medium text-white transition-colors hover:bg-red-700"
                  >
                    Tentar novamente
                  </button>
                </div>
              )}
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar
              orientation="vertical"
              className="flex w-2 touch-none select-none bg-zinc-100 p-0.5 dark:bg-zinc-900"
            >
              <ScrollArea.Thumb className="relative flex-1 rounded-full bg-zinc-400 dark:bg-zinc-600" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>

          <footer className="border-t border-zinc-200 bg-zinc-50 px-5 py-3 dark:border-zinc-800 dark:bg-zinc-900">
            <ChatInput onSend={sendMessage} isLoading={isLoading} />
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function EmptyState({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
      <p className="text-2xl">??</p>
      <div>
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
          Faca uma pergunta para comecar
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          A IA usa os dados do Pokemon que estao na tela como contexto.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onPick(suggestion)}
            className="rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-blue-400 hover:text-blue-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-500 dark:hover:text-blue-300"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <li className="flex w-full justify-start">
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-500 shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
        <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.3s] dark:bg-zinc-500" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.15s] dark:bg-zinc-500" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 dark:bg-zinc-500" />
      </div>
    </li>
  );
}

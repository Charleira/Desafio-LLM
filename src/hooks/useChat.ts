"use client";

import { useCallback, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { Pokemon } from "@/types/pokemon";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
}

interface UseChatParams {
  pokemon: Pokemon;
}

interface ChatApiResponse {
  answer?: string;
  error?: string;
}

const STORAGE_PREFIX = "chat:";
const MAX_STORED_MESSAGES = 40;

function getStorageKey(pokemonName: string): string {
  return `${STORAGE_PREFIX}${pokemonName.toLowerCase()}`;
}

function safeReadStorage(key: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m): m is ChatMessage =>
        typeof m === "object" &&
        m !== null &&
        "id" in m &&
        "role" in m &&
        "content" in m,
    );
  } catch {
    return [];
  }
}

function safeWriteStorage(key: string, messages: ChatMessage[]): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = messages.slice(-MAX_STORED_MESSAGES);
    window.localStorage.setItem(key, JSON.stringify(trimmed));
  } catch {
    // ignore quota errors
  }
}

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function useChat({ pokemon }: UseChatParams) {
  const storageKey = getStorageKey(pokemon.name);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);

  // Load persisted history on mount / when pokemon changes
  useEffect(() => {
    setMessages(safeReadStorage(storageKey));
  }, [storageKey]);

  // Persist on every change
  useEffect(() => {
    safeWriteStorage(storageKey, messages);
  }, [storageKey, messages]);

  const mutation = useMutation<string, Error, string>({
    mutationFn: async (question: string) => {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          pokemon: {
            name: pokemon.name,
            types: pokemon.types,
            abilities: pokemon.abilities,
            stats: pokemon.stats,
            height: pokemon.height,
            weight: pokemon.weight,
          },
        }),
      });

      const data = (await response.json().catch(() => ({}))) as ChatApiResponse;

      if (!response.ok) {
        const message =
          data.error ??
          (response.status === 429
            ? "Muitas perguntas em pouco tempo. Tente novamente em alguns segundos."
            : "Nao foi possivel obter resposta da IA.");
        throw new Error(message);
      }

      if (!data.answer) {
        throw new Error("A IA retornou uma resposta vazia.");
      }

      return data.answer;
    },
    onSuccess: (answer) => {
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: answer,
          createdAt: Date.now(),
        },
      ]);
    },
  });

  const sendMessage = useCallback(
    (question: string) => {
      const trimmed = question.trim();
      if (trimmed.length < 3) return;

      setLastQuestion(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "user",
          content: trimmed,
          createdAt: Date.now(),
        },
      ]);
      mutation.mutate(trimmed);
    },
    [mutation],
  );

  const retry = useCallback(() => {
    if (lastQuestion) {
      mutation.mutate(lastQuestion);
    }
  }, [lastQuestion, mutation]);

  const clear = useCallback(() => {
    setMessages([]);
    setLastQuestion(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(storageKey);
    }
  }, [storageKey]);

  return {
    messages,
    sendMessage,
    retry,
    clear,
    isLoading: mutation.isPending,
    error: mutation.error?.message ?? null,
  };
}

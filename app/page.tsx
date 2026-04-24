"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface Race {
  time: string;
  venue: string;
}

const TODAY_RACES: Race[] = [
  { time: "13:30", venue: "Kempton" },
  { time: "14:05", venue: "Newmarket" },
  { time: "14:40", venue: "Kempton" },
  { time: "15:15", venue: "Newmarket" },
  { time: "15:50", venue: "Sandown" },
  { time: "16:25", venue: "Kempton" },
  { time: "17:00", venue: "Newmarket" },
  { time: "17:35", venue: "Sandown" },
];

const SUGGESTIONS = [
  "What's the next race?",
  "Best tip today?",
  "Kempton tips",
  "Newmarket form",
  "Any each-way bets?",
];

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function getNextRace(): Race | null {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return (
    TODAY_RACES.find((r) => {
      const [h, m] = r.time.split(":").map(Number);
      return h * 60 + m > currentMinutes;
    }) ?? null
  );
}

export default function Home() {
  const today = new Date();
  const nextRace = getNextRace();

  const welcomeMessage: Message = {
    id: "welcome",
    role: "assistant",
    content: `Good ${today.getHours() < 12 ? "morning" : today.getHours() < 17 ? "afternoon" : "evening"}! I'm Guss, your racing assistant for today. We have ${TODAY_RACES.length} races across Kempton, Newmarket and Sandown. Ask me about tips, form, runners, or anything else.`,
    timestamp: today,
  };

  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const botId = (Date.now() + 1).toString();
    const botMsg: Message = {
      id: botId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, botMsg]);

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text();
        throw new Error(errText || "Request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        const snap = accumulated;
        setMessages((prev) =>
          prev.map((m) => (m.id === botId ? { ...m, content: snap } : m))
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sorry, something went wrong. Please try again.";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId ? { ...m, content: msg } : m
        )
      );
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--background)" }}>
      {/* Header */}
      <header
        className="flex-shrink-0 px-4 pt-4 pb-3 border-b"
        style={{ background: "var(--surface)", borderColor: "#2a3330" }}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏇</span>
            <span
              className="text-xl font-bold tracking-wide"
              style={{ color: "var(--accent)" }}
            >
              Guss Racing
            </span>
          </div>
          {nextRace ? (
            <div className="text-right">
              <div className="text-xs" style={{ color: "var(--muted)" }}>
                Next race
              </div>
              <div className="text-sm font-semibold" style={{ color: "var(--gold)" }}>
                {nextRace.time} · {nextRace.venue}
              </div>
            </div>
          ) : (
            <div className="text-xs" style={{ color: "var(--muted)" }}>
              Racing finished for today
            </div>
          )}
        </div>
        <div className="text-xs" style={{ color: "var(--muted)" }}>
          {formatDate(today)} · {TODAY_RACES.length} races scheduled
        </div>
      </header>

      {/* Race chips */}
      <div
        className="flex-shrink-0 flex gap-2 px-4 py-2 overflow-x-auto race-chips"
        style={{ background: "var(--background)" }}
      >
        {TODAY_RACES.map((race) => {
          const key = `${race.time}-${race.venue}`;
          const isNext =
            nextRace &&
            race.time === nextRace.time &&
            race.venue === nextRace.venue;
          return (
            <button
              key={key}
              onClick={() =>
                sendMessage(`Tell me about the ${race.time} at ${race.venue}`)
              }
              disabled={isLoading}
              className="flex-shrink-0 flex flex-col items-center px-3 py-1.5 rounded-lg text-xs transition-opacity hover:opacity-80 disabled:opacity-40"
              style={{
                background: isNext ? "#1a3025" : "var(--surface)",
                color: isNext ? "var(--accent)" : "var(--foreground)",
                border: isNext ? "1px solid var(--accent)" : "1px solid transparent",
              }}
            >
              <span className="font-bold">{race.time}</span>
              <span style={{ color: isNext ? "var(--accent)" : "var(--muted)" }}>
                {race.venue}
              </span>
            </button>
          );
        })}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollable px-4 py-3 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className="max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
              style={{
                background: msg.role === "user" ? "var(--accent)" : "var(--surface)",
                color: msg.role === "user" ? "#000300" : "var(--foreground)",
                borderBottomRightRadius: msg.role === "user" ? 4 : undefined,
                borderBottomLeftRadius: msg.role === "assistant" ? 4 : undefined,
              }}
            >
              {msg.content === "" && msg.role === "assistant" ? (
                <span style={{ color: "var(--muted)" }}>Thinking...</span>
              ) : (
                msg.content
              )}
            </div>
            <span className="text-xs mt-1 px-1" style={{ color: "var(--muted)" }}>
              {formatTime(msg.timestamp)}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      <div
        className="flex-shrink-0 flex gap-2 px-4 py-2 overflow-x-auto race-chips"
        style={{ background: "var(--background)" }}
      >
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => sendMessage(s)}
            disabled={isLoading}
            className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs border transition-opacity hover:opacity-80 disabled:opacity-40"
            style={{
              background: "transparent",
              color: "var(--muted)",
              borderColor: "#2a3330",
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div
        className="flex-shrink-0 flex items-center gap-3 px-4 py-3 border-t"
        style={{ background: "var(--surface)", borderColor: "#2a3330" }}
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={isLoading ? "Guss is thinking..." : "Ask about today's races..."}
          disabled={isLoading}
          className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none disabled:opacity-60"
          style={{
            background: "#0d1210",
            color: "var(--foreground)",
            border: "1px solid #2a3330",
          }}
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || isLoading}
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-opacity disabled:opacity-30"
          style={{ background: "var(--accent)" }}
        >
          {isLoading ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000300"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="10" strokeDasharray="40" strokeDashoffset="10">
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 12 12"
                  to="360 12 12"
                  dur="1s"
                  repeatCount="indefinite"
                />
              </circle>
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000300"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

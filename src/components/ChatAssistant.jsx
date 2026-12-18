"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, MessageCircle, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/utils";

const STARTERS = [
  "Birthday party for 80 guests, budget 40,000 BDT",
  "Best wedding package for 300 guests?",
  "How does payment work?",
  "Suggest a menu for a corporate lunch",
];

const WELCOME = {
  role: "assistant",
  content:
    "Hi! I'm **CaterPro Assistant**. Tell me your event type, guest count, budget and food preferences, and I'll suggest packages from our live catalogue.",
};

/** tiny, safe markdown: **bold**, bullet lines, line breaks */
function Rich({ text }) {
  return (
    <div className="space-y-1.5">
      {text.split("\n").filter(Boolean).map((line, i) => {
        const bullet = /^\s*[-*•]\s+/.test(line);
        const num = /^\s*\d+\.\s+/.test(line);
        const clean = line.replace(/^\s*[-*•]\s+/, "");
        const parts = clean.split(/(\*\*[^*]+\*\*)/g).map((p, k) =>
          p.startsWith("**") && p.endsWith("**") ? <strong key={k}>{p.slice(2, -2)}</strong> : <span key={k}>{p}</span>
        );
        return bullet ? (
          <div key={i} className="flex gap-2"><span className="text-primary">•</span><p>{parts}</p></div>
        ) : (
          <p key={i} className={num ? "pl-1" : ""}>{parts}</p>
        );
      })}
    </div>
  );
}

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput("");
    const history = messages.filter((m) => m !== WELCOME).map(({ role, content }) => ({ role, content })).slice(-10);
    setMessages((m) => [...m, { role: "user", content: msg }]);
    setLoading(true);
    try {
      const res = await api("/ai/chat", { method: "POST", body: { message: msg, history } });
      setMessages((m) => [...m, { role: "assistant", content: res.reply, suggestions: res.suggestions }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "assistant", error: true, content: err.status === 429 ? err.message : "Sorry, I couldn't reach the assistant right now. Please try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-primary py-3.5 pl-4 pr-5 font-semibold text-primary-content shadow-lift"
        aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask CaterPro AI"}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-3 z-50 flex h-[min(620px,calc(100vh-8rem))] w-[calc(100vw-1.5rem)] max-w-[400px] flex-col overflow-hidden rounded-[1.5rem] border border-base-300 bg-base-100 shadow-2xl sm:right-5"
            role="dialog"
            aria-label="CaterPro Assistant"
          >
            <header className="flex items-center gap-3 bg-neutral px-4 py-3.5 text-neutral-content">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-content">
                <Bot className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="font-semibold">CaterPro Assistant</p>
                <p className="flex items-center gap-1 text-xs text-neutral-content/65">
                  <Sparkles className="h-3 w-3" /> AI · answers from live packages
                </p>
              </div>
              <button className="btn btn-ghost btn-sm btn-square text-neutral-content" onClick={() => setMessages([WELCOME])} aria-label="Reset conversation" title="New chat">
                <RotateCcw className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto bg-base-200/40 p-4 text-sm">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[88%] ${m.role === "user" ? "" : "w-full"}`}>
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                        m.role === "user"
                          ? "rounded-br-md bg-primary text-primary-content"
                          : m.error
                            ? "rounded-bl-md border border-error/20 bg-error/5 text-error"
                            : "rounded-bl-md border border-base-300 bg-white"
                      }`}
                    >
                      <Rich text={m.content} />
                    </div>
                    {m.suggestions?.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {m.suggestions.map((s) => (
                          <Link
                            key={s._id}
                            href={`/packages/${s._id}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-xl border border-base-300 bg-white p-2 transition hover:border-primary hover:shadow-soft"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={s.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-semibold">{s.name}</p>
                              <p className="text-xs text-base-content/60">
                                {formatBDT(s.pricePerPerson)}/person · min {s.minGuests}
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-primary">View</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-base-content/60">
                  <span className="loading loading-dots loading-sm text-primary" /> Thinking about your event…
                </div>
              )}
              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {STARTERS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-base-300 bg-white px-3 py-1.5 text-left text-xs transition hover:border-primary hover:text-primary">
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex gap-2 border-t border-base-300 bg-base-100 p-3"
            >
              <input
                className="input input-sm h-10 flex-1"
                placeholder="Describe your event…"
                value={input}
                maxLength={1000}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Message"
              />
              <button className="btn btn-primary btn-sm btn-square h-10 w-10" disabled={loading || !input.trim()} aria-label="Send">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

import { demoCurrency } from "@/lib/money";
import { liveSummary, store } from "@/lib/spa-store";
import { useI18n } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Msg = { role: "user" | "agent"; text: string };

export function AgentChat() {
  const { market, locale } = useI18n();
  const il = market === "il" && locale === "he";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [offline, setOffline] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "agent",
      text: "Welcome to Aurelle Spa. Ask me about treatments, prices, opening hours or booking.",
    },
  ]);
  const sessionId = useRef(Math.random().toString(36).slice(2));
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open, sending]);

  const send = async (override?: string) => {
    const text = (override ?? input).trim();
    if (!text || sending) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/agent-chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: text,
          sessionId: sessionId.current,
          context: liveSummary(store.get()),
          lang: market === "il" ? locale : "en",
          currency: demoCurrency(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        offline?: boolean;
      };
      const failed = Boolean(data.offline) || !res.ok || !data.reply;
      setOffline(failed);
      setMessages((m) => [
        ...m,
        {
          role: "agent",
          text:
            data.reply ||
            data.error ||
            "The assistant is not available right now. Please ask at reception.",
        },
      ]);
    } catch {
      setOffline(true);
      setMessages((m) => [
        ...m,
        { role: "agent", text: "Couldn't reach the assistant, please try again." },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[27rem] w-[min(22rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[color:var(--gold)]/30 bg-background shadow-[var(--shadow-luxe)]">
          <div className="flex items-center justify-between border-b border-[color:var(--gold)]/25 px-4 py-3">
            <div>
              <div className="font-serif text-base leading-tight">Spa Concierge</div>
              <div className="text-[10px] uppercase tracking-[0.24em] text-[color:var(--gold)]">
                {offline ? "Offline" : "Demo assistant"}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] rounded-2xl bg-primary px-3.5 py-2 text-sm text-primary-foreground"
                      : "max-w-[90%] text-sm leading-relaxed text-foreground"
                  }
                >
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <div className="animate-pulse text-sm text-muted-foreground">Thinking…</div>
            )}
            <div ref={endRef} />
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-[color:var(--gold)]/20 px-3 pt-2.5">
            {(il
              ? ["שעות פתיחה", "טיפולים ומחירים", "הזמן הפנוי הקרוב", "שינוי או ביטול"]
              : ["Opening hours", "Treatments and prices", "Next free time", "Change or cancel"]
            ).map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={sending}
                onClick={() => void send(chip)}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
            className="flex items-center gap-2 border-t border-[color:var(--gold)]/25 p-3"
          >
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about treatments, bookings…"
              className="rounded-full"
            />
            <Button
              type="submit"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full"
              disabled={sending || !input.trim()}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}

      <Button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 h-14 w-14 rounded-full shadow-[var(--shadow-luxe)]"
        aria-label="Open the demo assistant"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </Button>
    </>
  );
}

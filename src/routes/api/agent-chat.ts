import { createFileRoute } from "@tanstack/react-router";
import { demoConciergeReply } from "@/lib/demo-concierge";
import { setDemoCurrency } from "@/lib/money";
import type { LiveSummary } from "@/lib/spa-store";

/** The browser's store is the only place the live data exists, so the page sends a small snapshot. */
function parseContext(raw: unknown): LiveSummary | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Partial<LiveSummary>;
  if (typeof r.hours !== "string" || !Array.isArray(r.treatments)) return undefined;
  const treatments = r.treatments.slice(0, 20).flatMap((t) => {
    if (!t || typeof t.title !== "string") return [];
    return [
      {
        title: t.title.slice(0, 80),
        description: typeof t.description === "string" ? t.description.slice(0, 300) : "",
        duration_minutes: Number(t.duration_minutes) || 60,
        price: Number(t.price) || 0,
        nextTimes: Array.isArray(t.nextTimes)
          ? t.nextTimes
              .filter((x): x is string => typeof x === "string")
              .slice(0, 5)
              .map((x) => x.slice(0, 60))
          : [],
      },
    ];
  });
  return { hours: r.hours.slice(0, 40), treatments };
}

export const Route = createFileRoute("/api/agent-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as {
          message?: unknown;
          sessionId?: unknown;
          context?: unknown;
          lang?: unknown;
          currency?: unknown;
        };
        const context = parseContext(body.context);
        const message = typeof body.message === "string" ? body.message.trim() : "";
        if (!message || message.length > 2000) {
          return new Response("Message is required", { status: 400 });
        }

        // The demo always uses the built-in concierge, which cannot fail or time out. A client build
        // can turn on a real AI agent (n8n) by setting AGENT_MODE=live and AGENT_WEBHOOK_URL.
        // Even then, if the agent fails the built-in concierge answers, so the chat always works.
        // Prices arrive as plain numbers: the page says which currency they are in.
        setDemoCurrency(body.currency === "ILS" ? "ILS" : "USD");
        const lang =
          body.lang === "he" ||
          body.lang === "ru" ||
          body.lang === "ar" ||
          body.lang === "fr" ||
          body.lang === "es"
            ? body.lang
            : "en";
        const webhookUrl = process.env["AGENT_WEBHOOK_URL"];
        if (!webhookUrl || process.env["AGENT_MODE"] !== "live") {
          return Response.json({ reply: demoConciergeReply(message, context, lang) });
        }

        let upstream: Response;
        try {
          upstream = await fetch(webhookUrl, {
            method: "POST",
            headers: {
              "content-type": "application/json",
            },
            body: JSON.stringify({
              message,
              sessionId: typeof body.sessionId === "string" ? body.sessionId : undefined,
              source: "abc-spa-web",
              // What is really bookable right now, so an AI agent can answer from live data.
              availability: context,
              sentAt: new Date().toISOString(),
            }),
          });
        } catch (err) {
          console.error("[agent-chat] network failure", err);
          return Response.json({ reply: demoConciergeReply(message, context, lang) });
        }

        const text = await upstream.text();
        const contentType = upstream.headers.get("content-type") ?? "";
        const looksLikeHtml = contentType.includes("text/html") || text.trimStart().startsWith("<");

        if (!upstream.ok || looksLikeHtml) {
          console.error(
            `[agent-chat] upstream ${upstream.status} from ${webhookUrl}:`,
            text.slice(0, 300),
          );
          return Response.json({ reply: demoConciergeReply(message, context, lang) });
        }

        let reply = text;
        try {
          const parsed = JSON.parse(text) as unknown;
          if (typeof parsed === "string") {
            reply = parsed;
          } else if (parsed && typeof parsed === "object") {
            const p = (Array.isArray(parsed) ? parsed[0] : parsed) as Record<string, unknown>;
            const candidate = p?.["reply"] ?? p?.["output"] ?? p?.["message"] ?? p?.["text"];
            reply = typeof candidate === "string" ? candidate : JSON.stringify(parsed);
          }
        } catch {
          /* plain-text reply */
        }

        return Response.json({ reply: reply.trim() || "…" });
      },
    },
  },
});

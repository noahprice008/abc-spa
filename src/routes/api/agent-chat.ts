import { createFileRoute } from "@tanstack/react-router";

const DEFAULT_WEBHOOK_URL =
  "https://uncover-quaking-shrouded.ngrok-free.dev/webhook/c7ebfd47-6bda-4443-9e32-48f10b23bc4a";

const OFFLINE_MESSAGE =
  "The concierge assistant is offline right now — please use the contact form below and we'll get back to you.";

export const Route = createFileRoute("/api/agent-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as {
          message?: unknown;
          sessionId?: unknown;
        };
        const message = typeof body.message === "string" ? body.message.trim() : "";
        if (!message || message.length > 2000) {
          return new Response("Message is required", { status: 400 });
        }

        const webhookUrl = process.env["AGENT_WEBHOOK_URL"] || DEFAULT_WEBHOOK_URL;

        let upstream: Response;
        try {
          upstream = await fetch(webhookUrl, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "ngrok-skip-browser-warning": "true",
            },
            body: JSON.stringify({
              message,
              sessionId: typeof body.sessionId === "string" ? body.sessionId : undefined,
              source: "abc-spa-web",
              sentAt: new Date().toISOString(),
            }),
          });
        } catch (err) {
          console.error("[agent-chat] network failure", err);
          return Response.json({
            reply: "",
            offline: true,
            error: "Couldn't reach the assistant, please try again.",
          });
        }

        const text = await upstream.text();
        const contentType = upstream.headers.get("content-type") ?? "";
        const looksLikeHtml =
          contentType.includes("text/html") || text.trimStart().startsWith("<");

        if (!upstream.ok || looksLikeHtml) {
          console.error(
            `[agent-chat] upstream ${upstream.status} from ${webhookUrl}:`,
            text.slice(0, 300),
          );
          return Response.json({ reply: "", offline: true, error: OFFLINE_MESSAGE });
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

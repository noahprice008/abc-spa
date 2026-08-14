import { createFileRoute } from "@tanstack/react-router";

const WEBHOOK_URL =
  "https://uncover-quaking-shrouded.ngrok-free.dev/webhook-test/c7ebfd47-6bda-4443-9e32-48f10b23bc4a";

export const Route = createFileRoute("/api/agent-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as { message?: unknown; sessionId?: unknown };
        const message = typeof body.message === "string" ? body.message.trim() : "";
        if (!message) return new Response("Message is required", { status: 400 });

        const upstream = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "content-type": "application/json", "ngrok-skip-browser-warning": "true" },
          body: JSON.stringify({
            message,
            sessionId: typeof body.sessionId === "string" ? body.sessionId : undefined,
            source: "abc-spa-web",
            sentAt: new Date().toISOString(),
          }),
        });

        const text = await upstream.text();
        if (!upstream.ok) {
          return Response.json(
            { reply: "", error: `Agent unavailable (${upstream.status})` },
            { status: 502 },
          );
        }

        let reply = text;
        try {
          const parsed = JSON.parse(text);
          reply =
            (typeof parsed === "string" && parsed) ||
            parsed?.reply ||
            parsed?.output ||
            parsed?.message ||
            parsed?.text ||
            JSON.stringify(parsed);
        } catch {
          /* plain text reply */
        }

        return Response.json({ reply: reply || "…" });
      },
    },
  },
});
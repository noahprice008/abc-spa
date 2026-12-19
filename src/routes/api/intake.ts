import { createFileRoute } from "@tanstack/react-router";
import { intakeSchema } from "@/lib/intake";

/**
 * Receives the client intake and hands it to the n8n workflow, which saves it, emails the
 * owner and sends the client their price list. The webhook address stays on the server.
 */
export const Route = createFileRoute("/api/intake")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = intakeSchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Invalid intake", { status: 400 });
        const { website, ...intake } = parsed.data;

        // A filled-in hidden field means a bot. Say "ok" so it does not retry.
        if (website) {
          console.warn("[hp] honeypot field was filled; message not sent on");
          return Response.json({ ok: true });
        }

        const url = process.env["INTAKE_WEBHOOK_URL"];
        if (!url) {
          console.error("[intake] INTAKE_WEBHOOK_URL is not set");
          return new Response("Not available", { status: 503 });
        }
        try {
          const upstream = await fetch(url, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              ...intake,
              source: "abc-spa-intake",
              sentAt: new Date().toISOString(),
            }),
          });
          if (!upstream.ok) {
            console.error(`[intake] upstream ${upstream.status}`);
            return new Response("Could not deliver", { status: 502 });
          }
        } catch (err) {
          console.error("[intake] network failure", err);
          return new Response("Could not deliver", { status: 502 });
        }
        return Response.json({ ok: true });
      },
    },
  },
});

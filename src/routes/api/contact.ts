import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { appConfig } from "@/lib/config";

/** The demo's own contact workflow. Only the home page form uses it; demo screens never email anyone. */
const DEMO_CONTACT_WEBHOOK = "https://n8n.elevex.digital/webhook/spa-contact";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().min(1).max(1000),
  website: z.string().max(200).optional(),
  topic: z.string().trim().max(60).optional(),
});

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Invalid message", { status: 400 });
        const { website, ...message } = parsed.data;

        // A filled-in hidden field means a bot. Say "ok" so it does not retry, but send nothing on.
        if (website) {
          console.warn("[hp] honeypot field was filled; message not sent on");
          return Response.json({ ok: true });
        }

        // In a client's own build, CONTACT_WEBHOOK_URL points at their n8n workflow (email, CRM, etc).
        // In the demo, only the home page form (topic "Home page") is sent on, to our own workflow.
        // Messages typed into the demo's treatment page stay in the demo and email nobody.
        const webhookUrl =
          process.env["CONTACT_WEBHOOK_URL"] ??
          (appConfig.mode === "demo" && message.topic === "Home page"
            ? DEMO_CONTACT_WEBHOOK
            : undefined);
        if (webhookUrl) {
          try {
            const upstream = await fetch(webhookUrl, {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                ...message,
                source: "abc-spa-contact",
                sentAt: new Date().toISOString(),
              }),
            });
            if (!upstream.ok) {
              console.error(`[contact] upstream ${upstream.status}`);
              return new Response("Could not deliver", { status: 502 });
            }
          } catch (err) {
            console.error("[contact] network failure", err);
            return new Response("Could not deliver", { status: 502 });
          }
        }
        return Response.json({ ok: true });
      },
    },
  },
});

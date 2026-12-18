import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  r: z.string().regex(/^[A-Za-z0-9_-]{6,64}$/),
  p: z.enum(["rise", "climb", "summit"]),
});

/** Passes a client's "go ahead with this package" click to the n8n workflow. */
export const Route = createFileRoute("/api/intake-accept")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Invalid choice", { status: 400 });
        const url = process.env["INTAKE_ACCEPT_WEBHOOK_URL"];
        if (!url) return new Response("Not available", { status: 503 });
        try {
          const upstream = await fetch(url, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ request_id: parsed.data.r, package: parsed.data.p }),
          });
          if (!upstream.ok) return new Response("Could not record", { status: 502 });
          return Response.json({ ok: true });
        } catch {
          return new Response("Could not record", { status: 502 });
        }
      },
    },
  },
});

# Fix the AI concierge 404 — switch to the production webhook

## What I checked

I POSTed to your production URL from the server:

`https://uncover-quaking-shrouded.ngrok-free.dev/webhook/c7ebfd47-...` → **404, ERR_NGROK_3200**

`ERR_NGROK_3200` means "tunnel not found": the ngrok agent for `uncover-quaking-shrouded.ngrok-free.dev` is not currently running, so nothing reaches n8n. The test path returns the same error. This is not an app bug — the spa forwards the message correctly; the far end is offline.

## What to change in the app

1. **Use the production webhook path** `/webhook/c7ebfd47-...` as the default target (instead of `/webhook-test/...`).
2. **Make the URL configurable** — read `AGENT_WEBHOOK_URL` from server settings, falling back to the production URL above. Every time ngrok restarts with a new hostname, only that value needs updating, no code change.
3. **Graceful offline handling** — detect ngrok error pages / HTML responses / 404s and never render them as the agent's reply. Show: "The concierge assistant is offline right now — please use the contact form below."
4. **Network/timeout failures** show "Couldn't reach the assistant, please try again," and the chat stays usable.
5. **Server-side logging** of upstream status plus a short body snippet so future outages are easy to diagnose.

## Technical notes

- `src/routes/api/agent-chat.ts`: read `process.env['AGENT_WEBHOOK_URL']` inside the handler with the production URL as default; keep the `ngrok-skip-browser-warning` header; treat non-2xx or `text/html` responses as `{ offline: true }` returned with status 200 so the UI can render a friendly line.
- `src/components/spa/AgentChat.tsx`: render the friendly offline message and show a subtle "offline" hint in the chat header after a failed call.

## Your side

Start the ngrok tunnel and make sure the n8n workflow is **Active** (production webhooks only respond when the workflow is activated). If ngrok gives you a new hostname, send it and I'll set `AGENT_WEBHOOK_URL`. A reserved ngrok domain or an n8n Cloud URL would avoid the URL changing on every restart.

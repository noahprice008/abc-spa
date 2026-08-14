# Fix the AI concierge 404

## What I checked

I sent a test message to the webhook from the server, using both the test path and the production path:

- `.../webhook-test/c7ebfd47-...` returns **404**
- `.../webhook/c7ebfd47-...` returns **404**

Both responses are the **ngrok error page**, not an n8n response. So the 404 is not coming from the spa app — the app is correctly forwarding the message, and the tunnel/workflow at the other end is not answering. Typical causes: the ngrok tunnel is no longer running, the URL changed, or the n8n test webhook is only listening while "Test workflow" is active.

## What to change in the app

The chat itself works, but it fails opaquely and the URL is hardcoded. Proposed fixes:

1. **Make the webhook URL configurable** — read it from a server-side setting (secret `AGENT_WEBHOOK_URL`) and fall back to the current ngrok URL when unset. This way the URL can be updated without a code change every time ngrok restarts.
2. **Try production, then test path** — POST to `/webhook/<id>`; if that returns 404, retry once against `/webhook-test/<id>`. Whichever answers wins.
3. **Clear, human error messages in the chat window** instead of a raw status code:
   - tunnel/workflow unreachable (404 / ngrok error page) → "The concierge assistant is offline right now — please use the contact form below."
   - timeout or network failure → "Couldn't reach the assistant, please try again."
4. **Detect ngrok interstitial/error HTML** in the response and treat it as an outage rather than showing HTML as the agent's reply.
5. Log the upstream status and a short body snippet server-side so future failures are diagnosable.

## Technical notes

- `src/routes/api/agent-chat.ts`: read `process.env['AGENT_WEBHOOK_URL']` inside the handler with the current ngrok URL as default; derive both `/webhook/` and `/webhook-test/` variants; sequential fetch with fallback; classify HTML/404 responses as "agent offline" and return `{ error, offline: true }` with status 200 so the UI can render a friendly line.
- `src/components/spa/AgentChat.tsx`: render the friendly message, keep the chat usable after a failure, and add a small "offline" hint in the header when the last call failed.

## What you need to do on your side

For the agent to actually reply, the ngrok tunnel must be running and the n8n workflow active (production webhook, or "Test workflow" clicked for the test URL). If the ngrok URL has changed, send me the new one and I'll set it.

## Recommendation on test vs production webhook

A production webhook is the right choice once this goes live, because:
- Test webhooks only listen while "Test workflow" is active in n8n.
- The production webhook URL is stable for the same workflow (no test-mode timeout).
- The app can call it from any browser, any time.

If you have a production URL, paste it here and I'll store it as `AGENT_WEBHOOK_URL` so the app uses it automatically. If you only have the test URL for now, the fallback/retry logic will keep the chat working whenever the test session is active.

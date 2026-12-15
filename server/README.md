# AI WORLD API (Cloudflare Worker)

This is the secure server-side bridge between the Android app and an OpenAI-compatible chat-completions provider.

## Required Worker environment variables / secrets

- `AI_BASE_URL`: provider API base ending in `/v1` (example format: `https://provider.example/v1`)
- `AI_API_KEY`: provider key; add as a **secret**, never commit it
- `AI_MODEL`: exact model identifier supported by the provider
- `ALLOWED_ORIGIN` (optional): allowed browser origin. Leave unset for the Android WebView/mobile app unless you know the required origin.

## Deploy using the Cloudflare dashboard

1. Create a Worker in a Cloudflare account (a parent/guardian may need to help with account eligibility and terms).
2. Paste the contents of `worker.js` into the Worker editor and deploy.
3. In Worker Settings → Variables and Secrets, add the three required values above. Mark `AI_API_KEY` as a secret.
4. Redeploy if prompted, then open `https://YOUR-WORKER.workers.dev/health`. It should return JSON with `ok: true`.
5. In AI WORLD → گفت‌وگوی عمومی, enter the Worker URL and tap بررسی اتصال.

The app never receives or stores the provider API key. The server validates message shape and length and limits each request to the latest 16 messages. Provider usage may cost money; check its current free-tier and billing terms before enabling it. Do not publish a key or paste it into chat, GitHub, or the Android app.

## API

- `GET /health`
- `POST /api/chat` with JSON: `{"messages":[{"role":"user","content":"سلام"}]}`

The provider endpoint is expected to support OpenAI-compatible `/chat/completions`.

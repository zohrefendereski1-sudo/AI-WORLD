# AI WORLD — Free-first multi-model gateway

AI WORLD loads a live catalog of free text models from OpenRouter. The server filters the catalog to model IDs ending in `:free` and also offers OpenRouter's automatic free-model router. Chat requests are restricted to those free-model IDs; paid model IDs are rejected and fall back to the free router.

## Setup

1. Deploy `worker.js` as a Cloudflare Worker.
2. With a parent/guardian reviewing the provider's age rules and privacy terms, create/configure an OpenRouter API key if the provider permits the account to do so.
3. In Worker Settings → Variables and Secrets, add `OPENROUTER_API_KEY` as a **Secret**. Never put the key in this repository, app, or chat.
4. Deploy/redeploy the Worker.
5. Test `/health`, then `/api/models`. The latter returns the current free text-model catalog.
6. In AI WORLD, save the Worker URL and tap connection check. Choose a free model in the chat screen.

Do not add a payment method or buy credits. If provider access requires an adult-owned account, an adult must handle setup and supervise it.

## API

- `GET /health`
- `GET /api/models`: free text models from `https://openrouter.ai/api/v1/models`, plus `openrouter/free`
- `POST /api/chat`: JSON `{"modelId":"provider/model:free","messages":[{"role":"user","content":"Hello"}]}`

The chat endpoint uses `https://openrouter.ai/api/v1/chat/completions`. The app's roundtable requests up to five models per topic. Even free models can have strict rate limits, and each call uses the account's free quota.

## Availability and limits

Free-model availability, quotas, provider privacy policies, and age requirements can change. OpenRouter documents that free variants ending in `:free` have no model usage price but are rate limited; its current documentation lists 20 requests/minute and 50 requests/day for these variants. A free model may be unavailable temporarily. AI WORLD does not guarantee uptime or unlimited use.

Official docs: https://openrouter.ai/docs
Free models: https://openrouter.ai/collections/free-models/

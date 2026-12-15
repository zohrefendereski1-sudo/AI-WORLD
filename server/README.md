# AI WORLD — Multi-model gateway

AI WORLD lists the live text-model catalog from OpenRouter and routes chat requests through one server-side credential. The catalog is dynamic; new models appear when the gateway lists them. A listed model is not necessarily free or available to every account.

## Setup

1. Deploy `worker.js` as a Cloudflare Worker.
2. In Worker Settings → Variables and Secrets, add `OPENROUTER_API_KEY` as a **Secret**. Never put the key in this repository, app, or chat.
3. Deploy/redeploy the Worker.
4. Test `/health`, then `/api/models`.
5. In AI WORLD, save the Worker URL and tap connection check. Choose a model in the chat screen.

Because the app is used by a teen, a parent/guardian should review provider age requirements, privacy terms, and spending settings and handle account creation/secret setup where required. Do not add a payment method or enable paid usage without adult review.

## API

- `GET /health`
- `GET /api/models`: live text models from `https://openrouter.ai/api/v1/models`
- `POST /api/chat`: JSON `{"modelId":"provider/model-id","messages":[{"role":"user","content":"Hello"}]}`

The chat endpoint uses `https://openrouter.ai/api/v1/chat/completions`. The app's roundtable requests up to five models per topic to limit accidental usage; each response may consume provider quota/credits.

## Availability and cost

OpenRouter documents a unified API for hundreds of models from many providers. Availability, free quotas, rate limits, privacy, and pricing vary by model and account and may change. Check the current model catalog and provider terms before use. Some models require paid credits. Listing a model does not mean AI WORLD has tested or endorsed it.

Official docs: https://openrouter.ai/docs
Model catalog: https://openrouter.ai/models

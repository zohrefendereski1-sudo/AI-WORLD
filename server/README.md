# AI WORLD API — Multi-model setup

The Worker serves a safe model catalog and routes chat requests to an allowlisted OpenAI-compatible provider. Provider credentials remain in Worker secrets.

## 1) Configure model catalog

Create a Worker variable named `MODEL_CATALOG` containing a JSON array. Example template (replace IDs/model names with the exact IDs shown in the provider dashboard):

```json
[
  {
    "id": "gemini-main",
    "name": "Gemini",
    "provider": "Google",
    "model": "YOUR_GEMINI_MODEL_ID",
    "baseUrl": "https://generativelanguage.googleapis.com/v1beta/openai",
    "keyEnv": "GEMINI_API_KEY"
  },
  {
    "id": "deepseek-main",
    "name": "DeepSeek",
    "provider": "DeepSeek",
    "model": "YOUR_DEEPSEEK_MODEL_ID",
    "baseUrl": "https://api.deepseek.com/v1",
    "keyEnv": "DEEPSEEK_API_KEY"
  },
  {
    "id": "groq-main",
    "name": "Groq hosted model",
    "provider": "Groq",
    "model": "YOUR_GROQ_MODEL_ID",
    "baseUrl": "https://api.groq.com/openai/v1",
    "keyEnv": "GROQ_API_KEY"
  },
  {
    "id": "mistral-main",
    "name": "Mistral",
    "provider": "Mistral AI",
    "model": "YOUR_MISTRAL_MODEL_ID",
    "baseUrl": "https://api.mistral.ai/v1",
    "keyEnv": "MISTRAL_API_KEY"
  },
  {
    "id": "qwen-main",
    "name": "Qwen",
    "provider": "Alibaba Cloud",
    "model": "YOUR_QWEN_MODEL_ID",
    "baseUrl": "https://dashscope.aliyuncs.com/compatible-mode/v1",
    "keyEnv": "QWEN_API_KEY"
  },
  {
    "id": "openrouter-main",
    "name": "OpenRouter models",
    "provider": "OpenRouter",
    "model": "YOUR_OPENROUTER_MODEL_ID",
    "baseUrl": "https://openrouter.ai/api/v1",
    "keyEnv": "OPENROUTER_API_KEY"
  }
]
```

Add each referenced `*_API_KEY` as a separate Worker **Secret**. Never put real keys in this repository, the app, or chat. You can add Anthropic Claude, OpenAI, xAI Grok, Together AI, Fireworks, Cerebras and other compatible providers by adding a catalog entry with the provider's official base URL, exact supported model ID and a secret binding name.

Only list providers/models for which you have legitimate API access. Model availability, pricing, free quotas and compatibility vary; verify them in the provider's official dashboard/docs. The model catalog exposes labels and model IDs, never keys.

## 2) Endpoints

- `GET /health`
- `GET /api/models` returns the public, sanitized catalog.
- `POST /api/chat` accepts `{"modelId":"gemini-main","messages":[{"role":"user","content":"Hello"}]}`.

The app can choose a model in the chat screen. The AI roundtable asks up to five configured models and displays their separate answers. This uses provider credits/quota for each request.

## 3) Deploy

Deploy `worker.js` in Cloudflare Workers, configure `MODEL_CATALOG` as a variable and each API key as a Secret, then test `/health` and `/api/models`. Review provider age requirements, billing and privacy terms with a parent/guardian before creating accounts or enabling paid usage.

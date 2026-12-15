const cors = () => ({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "Vary": "Origin"
});
const API = "https://openrouter.ai/api/v1";

export default {
  async fetch(request, env) {
    const headers = cors();
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({ ok: true, service: "AI WORLD multi-model API" }, { headers });
    }
    if (request.method === "GET" && url.pathname === "/api/models") {
      try {
        const response = await fetch(API + "/models");
        if (!response.ok) return Response.json({ error: "فهرست مدل‌ها فعلاً در دسترس نیست." }, { status: 502, headers });
        const data = await response.json();
        const models = (Array.isArray(data.data) ? data.data : [])
          .filter(m => m && typeof m.id === "string" && typeof m.name === "string" && m.id.endsWith(":free") &&
            (!m.architecture?.output_modalities || m.architecture.output_modalities.includes("text")))
          .map(m => ({
            id: m.id,
            name: m.name,
            provider: (m.id.split("/")[0] || "Other"),
            price: m.pricing?.prompt ? ("قیمت ورودی: " + m.pricing.prompt + " دلار/توکن") : ""
          }));
        models.unshift({ id: "openrouter/free", name: "انتخاب خودکار مدل رایگان", provider: "OpenRouter", price: "رایگان؛ انتخاب خودکار" });
        return Response.json({ models, total: models.length, source: "OpenRouter", freeOnly: true }, { headers });
      } catch {
        return Response.json({ error: "دریافت فهرست مدل‌ها ناموفق بود." }, { status: 502, headers });
      }
    }
    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return Response.json({ error: "Not found" }, { status: 404, headers });
    }
    if (!env.OPENROUTER_API_KEY) {
      return Response.json({ error: "سرور هنوز کلید محرمانه درگاه مدل‌ها را دریافت نکرده است." }, { status: 503, headers });
    }
    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 16) {
        return Response.json({ error: "ساختار پیام‌ها معتبر نیست." }, { status: 400, headers });
      }
      const requestedModel = typeof body.modelId === "string" ? body.modelId : "openrouter/free";
      const modelId = requestedModel === "openrouter/free" || /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+:free$/.test(requestedModel)
        ? requestedModel : "openrouter/free";
      const messages = body.messages.map(m => {
        if (!["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 4000) {
          throw new Error("پیام نامعتبر است.");
        }
        return { role: m.role, content: m.content };
      });
      const upstream = await fetch(API + "/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENROUTER_API_KEY,
          "Content-Type": "application/json",
          "X-OpenRouter-Title": "AI WORLD"
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: "system", content: "You are AI WORLD, a helpful, safe, honest assistant. Reply in the user's language. If unsure, say so." },
            ...messages
          ],
          max_tokens: 700,
          temperature: 0.7
        })
      });
      const data = await upstream.json();
      if (!upstream.ok) {
        const message = upstream.status === 402 ? "اعتبار حساب درگاه کافی نیست." :
          upstream.status === 429 ? "محدودیت موقت درخواست؛ کمی بعد دوباره امتحان کن." :
          upstream.status === 401 ? "کلید سرور معتبر نیست." : "مدل انتخاب‌شده فعلاً پاسخ نداد.";
        return Response.json({ error: message }, { status: upstream.status === 429 ? 429 : 502, headers });
      }
      const reply = data?.choices?.[0]?.message?.content;
      if (typeof reply !== "string" || !reply.trim()) {
        return Response.json({ error: "پاسخ متنی معتبری از مدل دریافت نشد." }, { status: 502, headers });
      }
      return Response.json({ reply, model: modelId }, { headers });
    } catch (error) {
      return Response.json({ error: error.message === "پیام نامعتبر است." ? error.message : "در پردازش درخواست خطایی رخ داد." }, { status: 400, headers });
    }
  }
};

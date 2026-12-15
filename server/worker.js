const cors = (origin) => ({
  "Access-Control-Allow-Origin": origin || "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "Vary": "Origin"
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "*";
    const headers = cors(allowed === "*" ? "*" : (origin === allowed ? origin : allowed));
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({ ok: true, service: "AI WORLD API" }, { headers });
    }
    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return Response.json({ error: "Not found" }, { status: 404, headers });
    }
    if (!env.AI_BASE_URL || !env.AI_API_KEY || !env.AI_MODEL) {
      return Response.json({ error: "سرور هنوز کامل پیکربندی نشده است." }, { status: 503, headers });
    }
    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 16) {
        return Response.json({ error: "ساختار پیام‌ها معتبر نیست." }, { status: 400, headers });
      }
      const messages = body.messages.map((m) => {
        if (!["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 4000) {
          throw new Error("پیام نامعتبر است.");
        }
        return { role: m.role, content: m.content };
      });
      const base = env.AI_BASE_URL.replace(/\/+$/, "");
      const upstream = await fetch(base + "/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.AI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.AI_MODEL,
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
        return Response.json({ error: "ارائه‌دهنده هوش مصنوعی پاسخ موفقی نداد." }, { status: 502, headers });
      }
      const reply = data?.choices?.[0]?.message?.content;
      if (typeof reply !== "string" || !reply.trim()) {
        return Response.json({ error: "پاسخ معتبری از مدل دریافت نشد." }, { status: 502, headers });
      }
      return Response.json({ reply }, { headers });
    } catch (error) {
      return Response.json({ error: error.message === "پیام نامعتبر است." ? error.message : "در پردازش درخواست خطایی رخ داد." }, { status: 400, headers });
    }
  }
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MODEL_DEFAULT = "gemini-2.5-flash-lite";

function readKeys(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return [...new Set(parsed.map(v => String(v).trim()).filter(Boolean))];
  } catch {}
  return [...new Set(raw.split(/[\n,;]+/).map(v => v.trim()).filter(Boolean))];
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function cleanText(value, max = 300) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function onRequestPost({ request, env }) {
  const keys = readKeys(env.GEMINI_API_KEYS);
  if (!keys.length) return json({ error: "AI_NOT_CONFIGURED", message: "Gemini keys are not configured on the server yet." }, 503);

  let input;
  try { input = await request.json(); }
  catch { return json({ error: "INVALID_JSON" }, 400); }

  const productName = cleanText(input.productName, 120);
  const market = cleanText(input.market, 80);
  const language = ["ar", "fr", "en"].includes(input.language) ? input.language : "en";
  const imageData = typeof input.imageData === "string" ? input.imageData : "";
  if (!productName && !imageData) return json({ error: "PRODUCT_REQUIRED" }, 400);

  let imagePart;
  if (imageData) {
    const match = imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return json({ error: "INVALID_IMAGE", message: "Use a PNG, JPG or WEBP image." }, 400);
    const approxBytes = Math.floor(match[2].length * 0.75);
    if (approxBytes > MAX_IMAGE_BYTES) return json({ error: "IMAGE_TOO_LARGE", message: "Image must be 5 MB or smaller for AI analysis." }, 413);
    imagePart = { inline_data: { mime_type: match[1], data: match[2] } };
  }

  const languageName = { ar: "Arabic", fr: "French", en: "English" }[language];
  const prompt = `Create conversion-focused but truthful product landing-page copy.
Product name: ${productName || "Infer a concise product name from the image"}.
Target market: ${market || "Global"}.
Output language: ${languageName}.
Do not invent certifications, medical claims, warranties, discounts, prices, shipping times, or performance facts. If details are unknown, use cautious generic wording.
Return ONLY valid JSON with exactly these keys:
{"title":"...","headline":"...","description":"...","benefits":["...","...","..."],"faq":[{"question":"...","answer":"..."},{"question":"...","answer":"..."}],"cta":"...","seoTitle":"...","seoDescription":"..."}
Keep title/headline concise, description under 65 words, benefits short, FAQ answers honest. No markdown fences.`;

  const model = cleanText(env.GEMINI_MODEL, 80) || MODEL_DEFAULT;
  const start = Number(env.GEMINI_KEY_START || 0) % keys.length;
  const failures = [];
  for (let attempt = 0; attempt < keys.length; attempt++) {
    const key = keys[(start + attempt) % keys.length];
    try {
      const parts = [{ text: prompt }];
      if (imagePart) parts.push(imagePart);
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0.65, maxOutputTokens: 900, responseMimeType: "application/json" }
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        failures.push({ status: response.status, message: payload?.error?.message || "Gemini request failed" });
        if ([400, 404].includes(response.status)) break;
        continue;
      }
      const raw = payload?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
      if (!raw) { failures.push({ status: 502, message: "Gemini returned an empty response" }); continue; }
      let content;
      try { content = JSON.parse(raw.replace(/^\`\`\`(?:json)?\s*/i, "").replace(/\s*\`\`\`$/, "")); }
      catch { failures.push({ status: 502, message: "Gemini returned invalid JSON" }); continue; }
      const result = {
        title: cleanText(content.title, 120) || productName,
        headline: cleanText(content.headline, 160),
        description: cleanText(content.description, 600),
        benefits: Array.isArray(content.benefits) ? content.benefits.slice(0, 4).map(v => cleanText(v, 120)).filter(Boolean) : [],
        faq: Array.isArray(content.faq) ? content.faq.slice(0, 4).map(v => ({ question: cleanText(v.question, 160), answer: cleanText(v.answer, 300) })) : [],
        cta: cleanText(content.cta, 60),
        seoTitle: cleanText(content.seoTitle, 160),
        seoDescription: cleanText(content.seoDescription, 240)
      };
      if (!result.headline || !result.description) { failures.push({ status: 502, message: "Generated content was incomplete" }); continue; }
      return json({ ok: true, model, content: result, keysTried: attempt + 1 });
    } catch (error) {
      failures.push({ status: 502, message: error?.message || "Network error" });
    }
  }
  const quotaOnly = failures.length && failures.every(f => [403, 429, 503, 502].includes(f.status));
  return json({
    error: quotaOnly ? "GEMINI_POOL_UNAVAILABLE" : "GEMINI_GENERATION_FAILED",
    message: quotaOnly ? "All configured Gemini keys are unavailable or quota-limited. Please retry later." : "Gemini could not generate this page.",
    attempts: failures.length
  }, quotaOnly ? 429 : 502);
}

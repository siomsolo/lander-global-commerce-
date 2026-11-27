const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const GEMINI_MODEL_DEFAULT = "gemini-2.5-flash-lite";
const GROQ_MODEL_DEFAULT = "llama-3.3-70b-versatile";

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

function parseContent(raw, productName) {
  if (!raw) throw new Error("The AI provider returned an empty response.");
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const parsed = JSON.parse(cleaned);
  const content = {
    title: cleanText(parsed.title, 120) || productName,
    headline: cleanText(parsed.headline, 160),
    description: cleanText(parsed.description, 600),
    benefits: Array.isArray(parsed.benefits) ? parsed.benefits.slice(0, 4).map(v => cleanText(v, 120)).filter(Boolean) : [],
    faq: Array.isArray(parsed.faq) ? parsed.faq.slice(0, 4).map(v => ({
      question: cleanText(v.question, 160),
      answer: cleanText(v.answer, 300)
    })).filter(v => v.question) : [],
    cta: cleanText(parsed.cta, 60),
    seoTitle: cleanText(parsed.seoTitle, 160),
    seoDescription: cleanText(parsed.seoDescription, 240)
  };
  if (!content.headline || !content.description) throw new Error("The AI response was incomplete.");
  return content;
}

function buildPrompt({ productName, market, language }) {
  const languageName = { ar: "Arabic", fr: "French", en: "English" }[language];
  return `Create conversion-focused but truthful product landing-page copy.
Product name: ${productName || "Infer a concise product name from the image"}.
Target market: ${market || "Global"}.
Output language: ${languageName}.
Do not invent certifications, medical claims, warranties, discounts, prices, shipping times, or performance facts. If details are unknown, use cautious generic wording.
Return ONLY valid JSON with exactly these keys:
{"title":"...","headline":"...","description":"...","benefits":["...","...","..."],"faq":[{"question":"...","answer":"..."},{"question":"...","answer":"..."}],"cta":"...","seoTitle":"...","seoDescription":"..."}
Keep title/headline concise, description under 65 words, benefits short, FAQ answers honest. No markdown fences.`;
}

async function callGemini({ keys, model, prompt, imagePart, productName, env }) {
  const start = Math.abs(Number(env.GEMINI_KEY_START || 0)) % keys.length;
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
        failures.push(response.status);
        if ([400, 404].includes(response.status)) break;
        continue;
      }
      const raw = payload?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
      try {
        return { content: parseContent(raw, productName), provider: "gemini", model, keysTried: attempt + 1 };
      } catch { failures.push(502); }
    } catch { failures.push(502); }
  }
  return { error: "GEMINI_UNAVAILABLE", failures };
}

async function callGroq({ apiKey, model, prompt, productName }) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You write truthful ecommerce landing-page copy. Return only valid JSON matching the requested schema." },
        { role: "user", content: prompt }
      ],
      temperature: 0.65,
      max_tokens: 900,
      response_format: { type: "json_object" }
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error?.message || `Groq request failed (${response.status}).`);
  const raw = payload?.choices?.[0]?.message?.content;
  return { content: parseContent(raw, productName), provider: "groq", model };
}

export async function onRequestPost({ request, env }) {
  let input;
  try { input = await request.json(); }
  catch { return json({ error: "INVALID_JSON", message: "Request body must be valid JSON." }, 400); }

  const productName = cleanText(input.productName, 120);
  const market = cleanText(input.market, 80);
  const language = ["ar", "fr", "en"].includes(input.language) ? input.language : "en";
  const imageData = typeof input.imageData === "string" ? input.imageData : "";
  if (!productName && !imageData) return json({ error: "PRODUCT_REQUIRED", message: "Add a product name or image." }, 400);

  let imagePart;
  if (imageData) {
    const match = imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return json({ error: "INVALID_IMAGE", message: "Use a PNG, JPG or WEBP image." }, 400);
    if (Math.floor(match[2].length * 0.75) > MAX_IMAGE_BYTES) {
      return json({ error: "IMAGE_TOO_LARGE", message: "Image must be 5 MB or smaller." }, 413);
    }
    imagePart = { inline_data: { mime_type: match[1], data: match[2] } };
  }

  const prompt = buildPrompt({ productName, market, language });
  const geminiKeys = readKeys(env.GEMINI_API_KEYS);
  const groqKey = cleanText(env.GROQ_API_KEY, 500);
  const geminiModel = cleanText(env.GEMINI_MODEL, 80) || GEMINI_MODEL_DEFAULT;
  const groqModel = cleanText(env.GROQ_MODEL, 100) || GROQ_MODEL_DEFAULT;
  const failures = [];

  if (geminiKeys.length) {
    const result = await callGemini({ keys: geminiKeys, model: geminiModel, prompt, imagePart, productName, env });
    if (result.content) return json({ ok: true, ...result });
    failures.push("Gemini unavailable");
  }

  // Groq text fallback is intentionally disabled for image requests: it must not pretend it inspected an image.
  if (groqKey && !imagePart) {
    try {
      const result = await callGroq({ apiKey: groqKey, model: groqModel, prompt, productName });
      return json({ ok: true, ...result });
    } catch (error) {
      failures.push("Groq unavailable");
    }
  }

  if (imagePart && !geminiKeys.length) {
    return json({ error: "IMAGE_AI_NOT_CONFIGURED", message: "Image understanding is not configured. Add a Gemini API key to the Lander server secrets." }, 503);
  }
  if (!geminiKeys.length && !groqKey) {
    return json({ error: "AI_NOT_CONFIGURED", message: "Add GEMINI_API_KEYS or GROQ_API_KEY as an encrypted server secret." }, 503);
  }
  return json({
    error: "AI_PROVIDERS_UNAVAILABLE",
    message: imagePart
      ? "The image-capable AI provider is unavailable. Please retry later."
      : "All configured AI providers are unavailable or quota-limited. Please retry later.",
    providersTried: failures
  }, 503);
}

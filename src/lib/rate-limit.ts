// Per-visitor rate limits for the API, applied in worker.ts before a request reaches Next.js.
// Uses Cloudflare's Rate Limiting bindings (see "ratelimits" in wrangler.jsonc). Counts are kept per
// Cloudflare location and are approximate, which is fine for stopping floods and scripted spam.
// Jordanian mobile carriers put many customers behind one IP (CGNAT), so limits stay generous.

export type RateLimiter = { limit(options: { key: string }): Promise<{ success: boolean }> };

type Rule = { binding: string; methods?: string[]; match: (path: string) => boolean };

// First matching rule wins.
const RULES: Rule[] = [
  // Customer forms that write to the database: orders, reviews, price alerts.
  { binding: "FORM_RATE_LIMIT", methods: ["POST"], match: (p) => p === "/api/orders" || p === "/api/reviews" || p === "/api/price-alerts" },
  // Photo uploads for the name necklace builder.
  { binding: "UPLOAD_RATE_LIMIT", methods: ["POST"], match: (p) => p === "/api/custom-design" },
  // Everything else under /api (gold rates, admin): a ceiling against floods only.
  { binding: "API_RATE_LIMIT", match: (p) => p.startsWith("/api/") }
];

const MESSAGES = {
  en: "Too many requests. Please wait a minute and try again, or message us on WhatsApp.",
  ar: "طلبات كثيرة جدًا. يرجى الانتظار دقيقة ثم المحاولة مرة أخرى، أو راسلنا على واتساب."
};

/** Returns a 429 response when the visitor is over the limit, otherwise null (let the request through). */
export async function checkRateLimit(request: Request, env: Record<string, unknown>): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const rule = RULES.find((r) => (!r.methods || r.methods.includes(request.method)) && r.match(path));
  if (!rule) return null;

  const limiter = env[rule.binding] as RateLimiter | undefined;
  if (!limiter?.limit) return null; // binding missing (local dev): don't block anyone

  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  try {
    const { success } = await limiter.limit({ key: `${rule.binding}:${path}:${ip}` });
    if (success) return null;
  } catch (error) {
    console.error("[rate-limit] limiter failed, letting the request through:", error);
    return null; // never take the shop down because the limiter had a hiccup
  }

  console.warn(`[rate-limit] 429 ${request.method} ${path} from ${ip}`);
  const arabic = /\/ar(\/|$)/.test(request.headers.get("referer") || "");
  return new Response(JSON.stringify({ error: arabic ? MESSAGES.ar : MESSAGES.en }), {
    status: 429,
    headers: { "content-type": "application/json; charset=utf-8", "retry-after": "60", "cache-control": "no-store" }
  });
}

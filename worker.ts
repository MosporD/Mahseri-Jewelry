// Cloudflare entry point: API rate limits, the OpenNext site, plus a daily cron that imports new Instagram posts.
// @ts-expect-error `.open-next/worker.js` only exists after `opennextjs-cloudflare build`
import { default as handler } from "./.open-next/worker.js";
import { checkRateLimit } from "./src/lib/rate-limit";

type Env = { CRON_SECRET?: string; [key: string]: unknown };
type Ctx = { waitUntil(promise: Promise<unknown>): void; passThroughOnException(): void };
type Site = { fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> };

const site = handler as Site;

const worker = {
  async fetch(request: Request, env: Env, ctx: Ctx) {
    const limited = await checkRateLimit(request, env);
    return limited ?? site.fetch(request, env, ctx);
  },

  async scheduled(_event: unknown, env: Env, ctx: Ctx) {
    const request = new Request("https://mahserijewellery.com/api/instagram/cron", {
      method: "POST",
      headers: { authorization: `Bearer ${env.CRON_SECRET || ""}` }
    });
    const response = await site.fetch(request, env, ctx);
    console.log("[cron] instagram sync:", response.status, await response.text());
  }
};

export default worker;

// @ts-expect-error generated at build time; needed only if the app uses these Durable Objects
export { DOQueueHandler, DOShardedTagCache } from "./.open-next/worker.js";

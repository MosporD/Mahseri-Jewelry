import "server-only";
import { createServiceSupabaseClient } from "./supabase";

const GRAPH = "https://graph.instagram.com";
const DAY = 24 * 60 * 60 * 1000;
const MAX_NEW_PER_RUN = 20;
const MAX_PAGES = 5;

type Supabase = NonNullable<ReturnType<typeof createServiceSupabaseClient>>;
type Media = {
  id: string;
  caption?: string;
  media_type: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp?: string;
};

export type SyncResult = { ok: boolean; added: number; skipped: number; tokenRefreshed: boolean; message: string };

/** The refreshed token lives in Supabase; INSTAGRAM_ACCESS_TOKEN seeds it the first time. */
async function loadToken(supabase: Supabase) {
  const { data } = await supabase.from("instagram_token").select("access_token, expires_at, refreshed_at").eq("id", 1).maybeSingle();
  if (data) return { token: data.access_token as string, expiresAt: new Date(data.expires_at).getTime(), refreshedAt: new Date(data.refreshed_at).getTime(), stored: true };
  const seed = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!seed) return null;
  // Unknown age: assume it may expire soon so it gets refreshed (and stored) on the first run.
  return { token: seed, expiresAt: Date.now() + 14 * DAY, refreshedAt: 0, stored: false };
}

/** Long-lived tokens last 60 days. Refresh once one is older than a day and within 30 days of expiry. */
async function refreshIfNeeded(supabase: Supabase, current: NonNullable<Awaited<ReturnType<typeof loadToken>>>) {
  const due = !current.stored || (Date.now() - current.refreshedAt > DAY && current.expiresAt - Date.now() < 30 * DAY);
  if (!due) return { token: current.token, refreshed: false };
  const url = new URL(`${GRAPH}/refresh_access_token`);
  url.searchParams.set("grant_type", "ig_refresh_token");
  url.searchParams.set("access_token", current.token);
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (!response.ok) {
    // A failed refresh must not block importing while the old token still works.
    console.error("[instagram-sync] token refresh failed:", response.status, await response.text().catch(() => ""));
    return { token: current.token, refreshed: false };
  }
  const body = (await response.json()) as { access_token: string; expires_in: number };
  await supabase.from("instagram_token").upsert({
    id: 1,
    access_token: body.access_token,
    expires_at: new Date(Date.now() + body.expires_in * 1000).toISOString(),
    refreshed_at: new Date().toISOString()
  });
  return { token: body.access_token, refreshed: true };
}

async function fetchMedia(token: string): Promise<Media[]> {
  const items: Media[] = [];
  let next: string | null = (() => {
    const url = new URL(`${GRAPH}/me/media`);
    url.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp");
    url.searchParams.set("limit", "25");
    url.searchParams.set("access_token", token);
    return url.toString();
  })();
  for (let page = 0; next && page < MAX_PAGES; page++) {
    const response = await fetch(next, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`Instagram answered HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);
    const body = (await response.json()) as { data?: Media[]; paging?: { next?: string } };
    items.push(...(body.data || []));
    next = body.paging?.next || null;
  }
  return items;
}

/** Instagram image links expire, so each photo is copied into the shop's own image storage. */
async function copyImage(supabase: Supabase, sourceUrl: string, igId: string) {
  const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`image HTTP ${response.status}`);
  const type = response.headers.get("content-type") || "image/jpeg";
  const extension = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
  const bucket = process.env.SUPABASE_PRODUCTS_BUCKET || "product-images";
  const path = `instagram/${igId}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(path, await response.arrayBuffer(), { contentType: type, upsert: true });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

export async function syncInstagram(): Promise<SyncResult> {
  const supabase = createServiceSupabaseClient();
  if (!supabase) return { ok: false, added: 0, skipped: 0, tokenRefreshed: false, message: "Supabase is not configured." };
  const current = await loadToken(supabase);
  if (!current) return { ok: false, added: 0, skipped: 0, tokenRefreshed: false, message: "Instagram is not connected yet: INSTAGRAM_ACCESS_TOKEN is not set." };

  try {
    const { token, refreshed } = await refreshIfNeeded(supabase, current);
    const media = (await fetchMedia(token)).filter((item) => (item.media_type === "VIDEO" ? item.thumbnail_url : item.media_url));

    const { data: known } = await supabase.from("instagram_imports").select("ig_id").in("ig_id", media.map((item) => item.id));
    const seen = new Set((known || []).map((row) => row.ig_id as string));
    const fresh = media.filter((item) => !seen.has(item.id));

    let added = 0;
    // Oldest first, so a failure part-way leaves the newest posts for the next run, not a gap.
    for (const item of fresh.slice(0, MAX_NEW_PER_RUN).reverse()) {
      try {
        const image = await copyImage(supabase, (item.media_type === "VIDEO" ? item.thumbnail_url : item.media_url) as string, item.id);
        const { error } = await supabase.from("instagram_imports").insert({
          ig_id: item.id,
          permalink: item.permalink,
          caption: item.caption || null,
          media_type: item.media_type,
          image_url: image,
          posted_at: item.timestamp || null
        });
        if (error) throw error;
        added++;
      } catch (error) {
        console.error(`[instagram-sync] skipped post ${item.id}:`, error);
      }
    }
    const left = Math.max(0, fresh.length - MAX_NEW_PER_RUN);
    return {
      ok: true,
      added,
      skipped: seen.size,
      tokenRefreshed: refreshed,
      message: added ? `Imported ${added} new post${added === 1 ? "" : "s"}${left ? `; ${left} more will come on the next run` : ""}.` : "No new posts."
    };
  } catch (error) {
    console.error("[instagram-sync] failed:", error);
    return { ok: false, added: 0, skipped: 0, tokenRefreshed: false, message: error instanceof Error ? error.message : "Instagram sync failed." };
  }
}

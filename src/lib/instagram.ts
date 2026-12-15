import "server-only";

export type InstagramPost = { id: string; image: string; permalink: string; caption: string; isVideo: boolean };

const TTL_MS = 30 * 60 * 1000;
let memo: { posts: InstagramPost[]; at: number } | null = null;

export const instagramHandle = "almahserijewellery";

/** The feed only shows when INSTAGRAM_ACCESS_TOKEN is set (Instagram API with Instagram Login, long-lived token). */
export function instagramEnabled() {
  return Boolean(process.env.INSTAGRAM_ACCESS_TOKEN);
}

export async function getInstagramPosts(limit = 8): Promise<InstagramPost[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return [];
  if (memo && Date.now() - memo.at < TTL_MS) return memo.posts.slice(0, limit);
  try {
    const url = new URL("https://graph.instagram.com/me/media");
    url.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink");
    url.searchParams.set("limit", "12");
    url.searchParams.set("access_token", token);
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as {
      data?: Array<{ id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string }>;
    };
    const posts = (data.data || [])
      .map((item) => ({
        id: item.id,
        image: (item.media_type === "VIDEO" ? item.thumbnail_url : item.media_url) || "",
        permalink: item.permalink,
        caption: (item.caption || "").slice(0, 140),
        isVideo: item.media_type === "VIDEO"
      }))
      .filter((post) => post.image);
    memo = { posts, at: Date.now() };
    return posts.slice(0, limit);
  } catch (error) {
    console.error("[instagram] feed unavailable:", error);
    return memo?.posts.slice(0, limit) || [];
  }
}

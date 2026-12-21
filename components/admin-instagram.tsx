"use client";

import { useCallback, useEffect, useState } from "react";
import { categories, gemTypes } from "@/src/lib/seed-data";

type AuthHeaders = () => Promise<Record<string, string>>;
type Post = { ig_id: string; permalink: string; caption: string | null; image_url: string; posted_at: string | null; media_type: string | null };
type Draft = { name: string; collection: string; category: string; material: string; gender: string; weight: string; manufacturing_fee: string; labor_fee: string };

const blank = (post: Post): Draft => ({
  name: (post.caption || "").split("\n")[0].slice(0, 60),
  collection: "gold",
  category: "Bracelets",
  material: "21K Gold",
  gender: "Her",
  weight: "",
  manufacturing_fee: "",
  labor_fee: ""
});

export function AdminInstagram({ authHeaders, onPublished }: { authHeaders: AuthHeaders; onPublished: () => void }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [connected, setConnected] = useState(true);
  const [expires, setExpires] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/instagram", { headers: await authHeaders() });
    const result = await response.json();
    if (!response.ok) {
      setStatus(result.error || "Could not load Instagram posts.");
      return;
    }
    setPosts(result.posts || []);
    setConnected(result.connected);
    setExpires(result.tokenExpiresAt);
  }, [authHeaders]);

  useEffect(() => {
    load(); // eslint-disable-line react-hooks/set-state-in-effect -- fetch on tab open
  }, [load]);

  async function sync() {
    setBusy(true);
    setStatus("Checking Instagram…");
    const response = await fetch("/api/admin/instagram/sync", { method: "POST", headers: await authHeaders() });
    const result = await response.json();
    setStatus(result.message || "Done.");
    setBusy(false);
    await load();
  }

  async function act(post: Post, action: "publish" | "reject") {
    const draft = drafts[post.ig_id] || blank(post);
    if (action === "reject" && !confirm("Hide this post? It will not be offered again.")) return;
    const response = await fetch(`/api/admin/instagram/${post.ig_id}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(await authHeaders()) },
      body: JSON.stringify({ action, fields: { ...draft, description: post.caption || "" } })
    });
    const result = await response.json();
    if (!response.ok) {
      setStatus(result.error || "Action failed.");
      return;
    }
    setPosts((current) => current.filter((item) => item.ig_id !== post.ig_id));
    setStatus(action === "publish" ? "Published to the shop." : "Post hidden.");
    if (action === "publish") onPublished();
  }

  const set = (post: Post, patch: Partial<Draft>) =>
    setDrafts((current) => ({ ...current, [post.ig_id]: { ...(current[post.ig_id] || blank(post)), ...patch } }));

  return (
    <section className="admin-panel">
      <h2>Instagram posts</h2>
      <p className="form-status">
        {connected
          ? "New posts are checked once a day. Add the name and weight to each piece you want to sell, then publish. Nothing goes live until you do."
          : "Instagram is not connected yet. Add INSTAGRAM_ACCESS_TOKEN in Cloudflare, then press the button below."}
        {expires ? ` The connection renews itself; it is currently valid until ${new Date(expires).toLocaleDateString("en-GB")}.` : ""}
      </p>
      <div className="admin-actions">
        <button className="btn btn-solid" type="button" disabled={busy} onClick={sync}>Check Instagram now</button>
      </div>
      {status ? <p className="form-status">{status}</p> : null}
      {posts.map((post) => {
        const draft = drafts[post.ig_id] || blank(post);
        return (
          <div key={post.ig_id} className="admin-form" style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: "1rem", marginTop: "1rem" }}>
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
              <img src={post.image_url} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover" }} />
              <a className="text-link" href={post.permalink} target="_blank" rel="noopener noreferrer">View on Instagram</a>
            </div>
            <div>
              <p style={{ whiteSpace: "pre-wrap", maxHeight: "6rem", overflow: "auto" }}>{post.caption || "(no caption)"}</p>
              <label>Product name<input value={draft.name} onChange={(event) => set(post, { name: event.target.value })} /></label>
              <label>Collection<select value={draft.collection} onChange={(event) => set(post, { collection: event.target.value })}><option value="gold">Gold</option><option value="silver">Silver</option><option value="gems">Gems</option></select></label>
              <label>Category<select value={draft.category} onChange={(event) => set(post, { category: event.target.value })}>{[...categories, ...gemTypes].map((category) => <option key={category}>{category}</option>)}</select></label>
              <label>Material<select value={draft.material} onChange={(event) => set(post, { material: event.target.value })}><option>21K Gold</option><option>18K Gold</option><option>925 Silver</option><option>Gemstone</option></select></label>
              <label>Gender<select value={draft.gender} onChange={(event) => set(post, { gender: event.target.value })}><option>Her</option><option>Him</option><option>Both</option></select></label>
              <label>Weight (grams)<input inputMode="decimal" value={draft.weight} onChange={(event) => set(post, { weight: event.target.value })} /></label>
              <label>Manufacturing fee (JOD)<input inputMode="decimal" value={draft.manufacturing_fee} onChange={(event) => set(post, { manufacturing_fee: event.target.value })} /></label>
              <label>Labour fee (JOD)<input inputMode="decimal" value={draft.labor_fee} onChange={(event) => set(post, { labor_fee: event.target.value })} /></label>
              <div className="admin-actions">
                <button className="btn btn-solid" type="button" onClick={() => act(post, "publish")}>Publish as product</button>
                <button className="btn btn-ghost" type="button" onClick={() => act(post, "reject")}>Not a product</button>
              </div>
            </div>
          </div>
        );
      })}
      {!posts.length ? <p className="form-status">No posts waiting.</p> : null}
    </section>
  );
}

import { getDict, type Lang } from "@/src/i18n";
import { getInstagramPosts, instagramEnabled, instagramHandle } from "@/src/lib/instagram";

/** Latest Instagram posts; renders nothing until the Instagram token is configured. */
export async function InstagramFeed({ lang }: { lang: Lang }) {
  if (!instagramEnabled()) return null;
  const posts = await getInstagramPosts(8);
  if (!posts.length) return null;
  const t = getDict(lang).instagram;
  const profile = `https://www.instagram.com/${instagramHandle}/`;

  return (
    <section className="section insta-section">
      <div className="container">
        <div className="section-head center">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2>{t.title}</h2>
        </div>
        <div className="insta-grid">
          {posts.map((post) => (
            <a key={post.id} className="insta-tile" href={post.permalink} target="_blank" rel="noopener noreferrer" aria-label={post.caption || t.viewPost}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Instagram CDN URLs expire; no optimisation wanted */}
              <img src={post.image} alt={post.caption} loading="lazy" />
              {post.isVideo ? <span className="insta-video" aria-hidden="true">▶</span> : null}
            </a>
          ))}
        </div>
        <p style={{ textAlign: "center", marginTop: "2rem" }}>
          <a className="btn btn-outline" href={profile} target="_blank" rel="noopener noreferrer">
            {t.follow} @{instagramHandle}
          </a>
        </p>
      </div>
    </section>
  );
}

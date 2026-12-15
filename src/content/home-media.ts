/**
 * Photos and video on the home page.
 *
 * These are free stock placeholders (Pexels / Unsplash licence: free for commercial use,
 * no attribution required). They set the mood only and never stand in for products.
 * Every source is recorded under `credit` so we can always show where an image came from.
 *
 * To use your own footage: put the files in /public/media/ and change `src` to e.g.
 * "/media/hero.mp4". Keep the hero clip 6–10 s, silent, about 1–2 MB.
 */

export type StockCredit = { author: string; source: string };

export type MediaImage = {
  src: string;
  alt: { en: string; ar: string };
  credit?: StockCredit;
};

/** Adds size/format parameters to an Unsplash or Pexels image URL; local files pass through. */
export function sized(src: string, width: number) {
  if (src.startsWith("https://images.unsplash.com/")) return `${src}?auto=format&fit=crop&q=70&w=${width}`;
  if (src.startsWith("https://images.pexels.com/")) return `${src}?auto=compress&cs=tinysrgb&w=${width}`;
  return src;
}

export function srcSet(src: string, widths = [640, 1024, 1600]) {
  if (src.startsWith("/")) return undefined;
  return widths.map((w) => `${sized(src, w)} ${w}w`).join(", ");
}

export const heroMedia = {
  video: "https://videos.pexels.com/video-files/5815082/5815082-hd_1920_1080_25fps.mp4",
  poster: "https://images.pexels.com/videos/5815082/pexels-photo-5815082.jpeg",
  credit: { author: "Videogrammer .com on Pexels", source: "https://www.pexels.com/video/golden-jewelry-close-up-5815082/" }
};

export const lifestyle = {
  worn: {
    src: "https://images.unsplash.com/photo-1598218940656-7126545fd283",
    alt: { en: "A woman wearing layered gold necklaces", ar: "امرأة ترتدي قلائد ذهبية متعددة" },
    credit: { author: "Gabriel Matula on Unsplash", source: "https://unsplash.com/photos/woIA_Sjo9hE" }
  },
  hands: {
    src: "https://images.unsplash.com/photo-1764181237984-70ac5f211b06",
    alt: { en: "Hands wearing gold rings and bracelets", ar: "أيدٍ تزيّنها خواتم وأساور ذهبية" },
    credit: { author: "Brandy Urstadt on Unsplash", source: "https://unsplash.com/photos/9b9SCjrZkXY" }
  },
  earring: {
    src: "https://images.unsplash.com/photo-1763628212781-7d52844cf358",
    alt: { en: "A gold and pearl earring, worn", ar: "حلق من الذهب واللؤلؤ" },
    credit: { author: "Giustina Barison on Unsplash", source: "https://unsplash.com/photos/vfgCzz5PFs0" }
  },
  stillLife: {
    src: "https://images.unsplash.com/photo-1617038220319-276d3cfab638",
    alt: { en: "Gold hoop earrings resting on stones", ar: "أقراط ذهبية دائرية على حجارة بيضاء" },
    credit: { author: "Nataliya Melnychuk on Unsplash", source: "https://unsplash.com/photos/5ngCICAXiH0" }
  },
  chain: {
    src: "https://images.unsplash.com/photo-1611107683227-e9060eccd846",
    alt: { en: "A fine gold chain on white linen", ar: "سلسلة ذهبية ناعمة على قماش أبيض" },
    credit: { author: "Syed F Hashemi on Unsplash", source: "https://unsplash.com/photos/aldDZePniqg" }
  }
} satisfies Record<string, MediaImage>;

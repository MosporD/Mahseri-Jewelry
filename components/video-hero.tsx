"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { heroMedia, sized, srcSet } from "@/src/content/home-media";
import { preferLite } from "@/src/lib/prefer-lite";
import { localePath } from "@/src/i18n";
import { useLang } from "./lang-provider";

/**
 * Full-screen editorial hero: a still poster paints at once, then a short silent loop
 * fades in once the page is idle. Slow phones, data saver and reduced motion keep the poster.
 */
export function VideoHero() {
  const { lang, t } = useLang();
  const h = t.hero;
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || preferLite()) return;

    let idle = 0;
    const start = () => {
      video.src = heroMedia.video;
      video.load();
      video.play().catch(() => undefined);
    };
    const onPlaying = () => section.classList.add("vh-live");
    video.addEventListener("playing", onPlaying);
    const whenIdle = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      idle = ric ? ric(start, { timeout: 2000 }) : window.setTimeout(start, 500);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      video.removeEventListener("playing", onPlaying);
      window.removeEventListener("load", whenIdle);
      const cic = (window as Window & { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback;
      if (cic) cic(idle);
      else window.clearTimeout(idle);
      video.pause();
    };
  }, []);

  return (
    <section className="video-hero" ref={sectionRef}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="vh-poster"
        src={sized(heroMedia.poster, 1600)}
        srcSet={srcSet(heroMedia.poster, [800, 1280, 1920])}
        sizes="100vw"
        alt=""
        fetchPriority="high"
      />
      <video ref={videoRef} className="vh-video" muted loop playsInline preload="none" aria-hidden="true" />
      <div className="vh-shade" />
      <div className="vh-copy container">
        <p className="eyebrow">{h.eyebrow}</p>
        <h1>
          {h.titleA}
          <em>{h.titleEm}</em>
          {h.titleB}
        </h1>
        <div className="vh-actions">
          <Link className="btn btn-gold" href={localePath(lang, "/shop")}>{h.explore}</Link>
          <Link className="btn vh-ghost" href={localePath(lang, "/custom-name")}>{t.custom.promoButton}</Link>
        </div>
      </div>
      <span className="vh-scroll" aria-hidden="true" />
    </section>
  );
}

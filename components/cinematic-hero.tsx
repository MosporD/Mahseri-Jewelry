"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { localePath } from "@/src/i18n";
import { useLang } from "./lang-provider";

/** Ramp 0→1 over [a,b], hold 1 over [b,c], fall back to 0 over [c,d]. */
function fade(p: number, a: number, b: number, c: number, d: number) {
  if (p <= a || p >= d) return 0;
  if (p < b) return (p - a) / (b - a);
  if (p <= c) return 1;
  return 1 - (p - c) / (d - c);
}

const phaseWindows: Array<[number, number, number, number]> = [
  [-1, 0, 0.18, 0.34],
  [0.34, 0.48, 0.6, 0.74],
  [0.72, 0.86, 9, 10]
];

/**
 * Phones that should skip the 3D scene: data saver on, slow network, or very little memory/CPU.
 * They get the still poster instead of downloading and running three.js.
 */
function preferLite() {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return true;
  if (nav.connection?.effectiveType && /(^|-)2g$/.test(nav.connection.effectiveType)) return true;
  if (nav.deviceMemory && nav.deviceMemory <= 2) return true;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) return true;
  return false;
}

export function CinematicHero() {
  const { lang, t } = useLang();
  const h = t.hero;
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const phaseRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cueRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasHostRef.current;
    if (!section || !host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = reduced || preferLite();
    if (lite) section.classList.add("cine-static");

    const getProgress = () => {
      if (lite) return 0;
      const rect = section.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      return span <= 0 ? 0 : Math.min(Math.max(-rect.top / span, 0), 1);
    };

    // Text phases follow the scroll position; this is cheap and runs without three.js.
    let ticking = 0;
    const updateCopy = () => {
      ticking = 0;
      const p = getProgress();
      phaseRefs.current.forEach((phase, index) => {
        if (!phase) return;
        const alpha = lite ? (index === 0 ? 1 : 0) : fade(p, ...phaseWindows[index]);
        phase.style.opacity = alpha.toFixed(3);
        phase.style.transform = `translateY(${((1 - alpha) * 26).toFixed(1)}px)`;
        phase.style.pointerEvents = alpha > 0.5 ? "auto" : "none";
      });
      if (cueRef.current) cueRef.current.style.opacity = String(Math.max(0, 1 - p * 12));
    };
    const onScroll = () => {
      if (!ticking) ticking = requestAnimationFrame(updateCopy);
    };
    updateCopy();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // The 3D scene (three.js, ~560 KB) loads only after the page is idle, and never on lite devices.
    let cleanupScene: (() => void) | null = null;
    let cancelled = false;
    let idleHandle = 0;
    const loadScene = () => {
      import("./cinematic-scene").then(({ startScene }) => {
        if (cancelled) return;
        cleanupScene = startScene({
          section,
          host,
          hint: hintRef.current,
          reduced,
          getProgress,
          onFirstFrame: () => section.classList.add("cine-live")
        });
      });
    };
    const whenIdle = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      idleHandle = ric ? ric(loadScene, { timeout: 2500 }) : window.setTimeout(loadScene, 600);
    };
    if (!lite) {
      if (document.readyState === "complete") whenIdle();
      else window.addEventListener("load", whenIdle, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("load", whenIdle);
      if (ticking) cancelAnimationFrame(ticking);
      const cic = (window as Window & { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback;
      if (cic) cic(idleHandle);
      else window.clearTimeout(idleHandle);
      cleanupScene?.();
    };
  }, []);

  return (
    <section className="cine-hero" ref={sectionRef}>
      <div className="cine-stage">
        <div className="cine-bg" />
        {/* Still of the rings: shows instantly, stays on lite devices, fades out once the 3D scene draws. */}
        <picture className="cine-poster">
          <source media="(max-width: 900px)" srcSet="/assets/art/hero-rings-narrow.webp" />
          <img src="/assets/art/hero-rings-wide.webp" alt="" fetchPriority="high" decoding="async" />
        </picture>
        <div className="cine-canvas" ref={canvasHostRef} />
        <div className="cine-vignette" />

        <div className="cine-copy">
          <div
            className="cine-phase"
            ref={(node) => {
              phaseRefs.current[0] = node;
            }}
          >
            <p className="eyebrow">{h.eyebrow}</p>
            <h1>
              {h.titleA}<em>{h.titleEm}</em>{h.titleB}
            </h1>
            <p className="cine-lead">
              {h.lead}
            </p>
            <div className="hero-actions">
              <Link className="btn btn-gold" href={localePath(lang, "/shop")}>
                {h.explore}
              </Link>
              <Link className="btn btn-light" href={localePath(lang, "/about")}>
                {h.craft}
              </Link>
            </div>
          </div>

          <div
            className="cine-phase"
            ref={(node) => {
              phaseRefs.current[1] = node;
            }}
          >
            <p className="eyebrow">{h.eyebrow2}</p>
            <h2>{h.title2}</h2>
            <p className="cine-lead">
              {h.lead2}
            </p>
            <div className="cine-stats">
              <div>
                <strong>35+</strong>
                <span>{h.statYears}</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>{h.statInHouse}</span>
              </div>
              <div>
                <strong>{h.statWarrantyValue}</strong>
                <span>{h.statWarranty}</span>
              </div>
            </div>
          </div>

          <div
            className="cine-phase"
            ref={(node) => {
              phaseRefs.current[2] = node;
            }}
          >
            <p className="eyebrow">{h.eyebrow3}</p>
            <h2>{h.title3}</h2>
            <p className="cine-lead">
              {h.lead3}
            </p>
            <div className="hero-actions">
              <Link className="btn btn-gold" href={localePath(lang, "/shop")}>
                {h.shop}
              </Link>
            </div>
          </div>
        </div>

        <div className="cine-hint" ref={hintRef} aria-hidden="true">
          <span className="cine-hint-icon">↻</span> {h.drag}
        </div>
        <div className="cine-cue" ref={cueRef} aria-hidden="true">
          {h.scroll}
        </div>
      </div>
    </section>
  );
}

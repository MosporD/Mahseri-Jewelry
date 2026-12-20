"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { CustomChain, CustomFont, CustomKarat } from "@/src/lib/custom-name";

const METAL_STOPS: Record<CustomKarat, string[]> = {
  "21K": ["#fff3c4", "#f1cc6b", "#c18f2c", "#8a5f16", "#e9c25d", "#fff0b8"],
  "18K": ["#fff8e2", "#ead39a", "#c7a35a", "#8e7136", "#dcc183", "#fbf0cf"],
  "925": ["#ffffff", "#e6e8ec", "#b5bac2", "#7d838c", "#d4d8de", "#ffffff"]
};

/** One link pattern per chain style, drawn along the same curve. */
function ChainStroke({ d, chain, id }: { d: string; chain: CustomChain; id: string }) {
  const metal = `url(#${id}-metal-flat)`;
  const shade = `url(#${id}-shade)`;
  switch (chain) {
    case "box":
      return (
        <>
          <path d={d} fill="none" stroke={shade} strokeWidth="5" />
          <path d={d} fill="none" stroke={metal} strokeWidth="4.4" strokeDasharray="4.5 1.5" />
        </>
      );
    case "rope":
      return (
        <>
          <path d={d} fill="none" stroke={shade} strokeWidth="6.5" strokeLinecap="round" />
          <path d={d} fill="none" stroke={metal} strokeWidth="6" strokeDasharray="2.2 2" strokeLinecap="butt" transform="translate(0.8 -0.8)" />
          <path d={d} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" strokeDasharray="1 3.2" />
        </>
      );
    case "singapore":
      return (
        <>
          <path d={d} fill="none" stroke={metal} strokeWidth="2.6" strokeDasharray="6 3" strokeLinecap="round" transform="translate(0 -1.4)" />
          <path d={d} fill="none" stroke={shade} strokeWidth="2.6" strokeDasharray="6 3" strokeDashoffset="4.5" strokeLinecap="round" transform="translate(0 1.4)" />
        </>
      );
    case "figaro":
      return <path d={d} fill="none" stroke={metal} strokeWidth="3.2" strokeDasharray="13 2.5 4.5 2.5 4.5 2.5 4.5 2.5" strokeLinecap="round" />;
    default:
      return (
        <>
          <path d={d} fill="none" stroke={metal} strokeWidth="3" strokeDasharray="7 3.5" strokeLinecap="round" />
          <path d={d} fill="none" stroke={shade} strokeWidth="1.6" strokeDasharray="3.5 7" strokeDashoffset="-5.2" strokeLinecap="round" />
        </>
      );
  }
}

/** Mirrored scroll flourish used by the ornate (مزخرف) style. */
function Flourish({ x, y, flip, fill }: { x: number; y: number; flip?: boolean; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill="none" stroke={fill} strokeWidth="4" strokeLinecap="round">
      <path d="M0 0 C -14 -26, -46 -30, -56 -8 C -64 10, -44 24, -32 10 C -24 0, -36 -10, -42 -2" />
      <path d="M-6 8 C -24 26, -52 30, -66 22" strokeWidth="3" />
      <circle cx="-70" cy="20" r="3.6" fill={fill} stroke="none" />
      <path d="M-30 -24 l5 -9 l5 9 l-5 9 z" fill={fill} stroke="none" />
    </g>
  );
}

export function NameNecklacePreview({
  name,
  family,
  rtl,
  font,
  karat,
  chain,
  weight = 1,
  label
}: {
  name: string;
  family: string;
  rtl: boolean;
  font: CustomFont;
  karat: CustomKarat;
  chain: CustomChain;
  /** Chosen grams relative to our standard weight (1 = standard). */
  weight?: number;
  label: string;
}) {
  const id = "nb";
  const textRef = useRef<SVGTextElement>(null);
  const [box, setBox] = useState({ x: 170, y: 230, width: 260, height: 90, scale: 1 });
  const ornate = font === "ornate";
  const maxWidth = ornate ? 380 : 470;

  useLayoutEffect(() => {
    const measure = () => {
      const el = textRef.current;
      if (!el) return;
      const b = el.getBBox();
      const scale = b.width > maxWidth ? maxWidth / b.width : 1;
      setBox({ x: 300 - (b.width * scale) / 2, y: 268 - (b.height * scale) / 2, width: b.width * scale, height: b.height * scale, scale });
    };
    measure();
    // Web fonts change the width once they arrive.
    document.fonts?.ready.then(measure).catch(() => {});
  }, [name, family, maxWidth]);

  const stops = METAL_STOPS[karat];
  const ringY = box.y + box.height * 0.32;
  const leftX = box.x + Math.min(18, box.width * 0.08) - (ornate ? 62 : 0);
  const rightX = box.x + box.width - Math.min(18, box.width * 0.08) + (ornate ? 62 : 0);
  const leftChain = `M28 0 C 50 90, ${leftX - 70} ${ringY - 60}, ${leftX} ${ringY - 6}`;
  const rightChain = `M572 0 C 550 90, ${rightX + 70} ${ringY - 60}, ${rightX} ${ringY - 6}`;
  const flat = stops[2];

  return (
    <svg className="nb-svg" viewBox="0 0 600 440" role="img" aria-label={label}>
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
          {stops.map((color, index) => (
            <stop key={index} offset={index / (stops.length - 1)} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}-metal-flat`} x1="0" x2="1">
          <stop offset="0" stopColor={stops[3]} />
          <stop offset="0.5" stopColor={stops[1]} />
          <stop offset="1" stopColor={stops[3]} />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" x2="1">
          <stop offset="0" stopColor={stops[3]} />
          <stop offset="1" stopColor={stops[2]} />
        </linearGradient>
        <filter id={`${id}-bevel`} x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="4" specularConstant="0.9" specularExponent="22" lightingColor="#ffffff" result="spec">
            <feDistantLight azimuth="235" elevation="48" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
          <feComposite in="SourceGraphic" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.75" k4="0" result="lit" />
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#000" floodOpacity="0.55" />
        </filter>
        <radialGradient id={`${id}-bg`} cx="50%" cy="42%" r="70%">
          <stop offset="0" stopColor={karat === "925" ? "#3a3d44" : "#3d321f"} />
          <stop offset="1" stopColor="#141210" />
        </radialGradient>
      </defs>

      <rect width="600" height="440" fill={`url(#${id}-bg)`} />
      <ChainStroke d={leftChain} chain={chain} id={id} />
      <ChainStroke d={rightChain} chain={chain} id={id} />

      <g filter={`url(#${id}-bevel)`}>
        <circle cx={leftX} cy={ringY} r="6.5" fill="none" stroke={`url(#${id}-metal)`} strokeWidth="3" />
        <circle cx={rightX} cy={ringY} r="6.5" fill="none" stroke={`url(#${id}-metal)`} strokeWidth="3" />
        {ornate ? (
          <>
            <Flourish x={box.x - 4} y={268} fill={flat} />
            <Flourish x={box.x + box.width + 4} y={268} flip fill={flat} />
            <path
              d={`M${box.x + 10} ${box.y + box.height + 8} Q 300 ${box.y + box.height + 34}, ${box.x + box.width - 10} ${box.y + box.height + 8}`}
              fill="none"
              stroke={flat}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path d={`M300 ${box.y + box.height + 12} l9 12 l-9 12 l-9 -12 z`} fill={flat} />
            <circle cx="300" cy={box.y + box.height + 46} r="4" fill={flat} />
          </>
        ) : null}
        <text
          ref={textRef}
          x="300"
          y="268"
          textAnchor="middle"
          dominantBaseline="central"
          direction={rtl ? "rtl" : "ltr"}
          transform={box.scale < 1 ? `translate(300 268) scale(${box.scale}) translate(-300 -268)` : undefined}
          style={{ fontFamily: family, fontSize: ornate ? 104 : 112, fontWeight: rtl && ornate ? 700 : 400 }}
          fill={`url(#${id}-metal)`}
          stroke={weight < 0.9 ? stops[3] : `url(#${id}-metal)`}
          strokeWidth={Math.min(7, Math.max(0.6, 2.4 * weight))}
          paintOrder="stroke"
        >
          {name}
        </text>
      </g>
      <text x="22" y="420" direction="ltr" textAnchor="start" className="nb-svg-label">{label}</text>
    </svg>
  );
}

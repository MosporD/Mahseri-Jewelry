import { getDict, type Lang } from "@/src/i18n";

const gold = "var(--gold)";
const soft = "rgba(185, 151, 79, 0.4)";

function DesignIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="32" cy="50" r="14" stroke={gold} strokeWidth="2.2" strokeDasharray="3.5 4.5" />
      <circle cx="32" cy="50" r="9" stroke={soft} strokeWidth="1.2" />
      <path d="M62 14 L68 20 L48 40 L40 42 L42 34 Z" stroke={gold} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M58 18 L64 24" stroke={soft} strokeWidth="1.2" />
    </svg>
  );
}

function CastIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path d="M22 24 L58 24 L52 46 Q40 52 28 46 Z" stroke={gold} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M22 24 L16 18 M58 24 L64 18" stroke={soft} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M40 52 V58" stroke={gold} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="40" cy="64" r="2.6" fill={gold} />
    </svg>
  );
}

function SetIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path d="M28 32 L40 20 L52 32 L40 50 Z" stroke={gold} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M28 32 H52" stroke={soft} strokeWidth="1.2" />
      <path d="M40 20 V50" stroke={soft} strokeWidth="1.2" />
      <path d="M26 42 L22 58 M54 42 L58 58" stroke={gold} strokeWidth="2" strokeLinecap="round" />
      <path d="M22 58 H58" stroke={gold} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PolishIcon() {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="36" cy="46" r="13" stroke={gold} strokeWidth="2.4" />
      <circle cx="36" cy="46" r="8" stroke={soft} strokeWidth="1.2" />
      <path d="M56 18 V34 M48 26 H64" stroke={gold} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M62 44 V52 M58 48 H66" stroke={soft} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function HallmarkSeal({ text }: { text: string }) {
  return (
    <div className="hallmark-seal-wrap">
      <svg className="hallmark-seal" viewBox="0 0 180 180" fill="none" aria-hidden="true">
        <defs>
          <path
            id="seal-arc"
            d="M90 90 m -62 0 a 62 62 0 1 1 124 0 a 62 62 0 1 1 -124 0"
          />
        </defs>
        <g className="seal-spin">
          <circle cx="90" cy="90" r="86" stroke={soft} strokeWidth="1" strokeDasharray="2 5" />
          <circle cx="90" cy="90" r="74" stroke={soft} strokeWidth="1" />
          <text fill={gold} fontSize="10.5" letterSpacing="3.2" fontFamily="var(--sans)">
            <textPath href="#seal-arc">{text}</textPath>
          </text>
        </g>
        <circle cx="90" cy="90" r="44" stroke={gold} strokeWidth="1.4" />
        <text
          x="90"
          y="105"
          textAnchor="middle"
          fill="var(--charcoal)"
          fontSize="44"
          fontFamily="var(--serif)"
        >
          M
        </text>
      </svg>
    </div>
  );
}

const stepIcons: Array<[string, React.ReactNode]> = [
  ["01", <DesignIcon key="design" />],
  ["02", <CastIcon key="cast" />],
  ["03", <SetIcon key="set" />],
  ["04", <PolishIcon key="polish" />]
];

export function Craftsmanship({ lang = "en" }: { lang?: Lang }) {
  const c = getDict(lang).craft;
  return (
    <>
      <div className="craft-head">
        <div className="section-head">
          <p className="eyebrow">{c.eyebrow}</p>
          <h2>{c.title}</h2>
          <p className="lead">{c.lead}</p>
        </div>
        <HallmarkSeal text={c.seal} />
      </div>
      <div className="craft-grid">
        {stepIcons.map(([no, icon], index) => (
          <article className="craft-step" key={no}>
            <div className="craft-icon">{icon}</div>
            <span className="step-no">{no}</span>
            <h3>{c.steps[index][0]}</h3>
            <p>{c.steps[index][1]}</p>
          </article>
        ))}
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';

/**
 * ScreenBench Free Motion 1: TextReveal (逐字波浪揭示)
 */
export function TextReveal({ text, className = '' }) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setInView(true));
    return () => window.cancelAnimationFrame(id);
  }, [text]);

  function replay() {
    setInView(false);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setInView(true));
    });
  }

  return (
    <span
      className={`bn-trv ${inView ? 'is-in' : ''} ${className}`}
      onClick={replay}
      title="点击重播动效"
    >
      {Array.from(String(text)).map((char, idx) => (
        <span key={`${char}-${idx}`} style={{ transitionDelay: `${idx * 22}ms` }}>
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}

/**
 * ScreenBench Free Motion 2: AiThoughtPill (AI 思考流光胶囊)
 */
const DEFAULT_PHASES = [
  '正在读取学科时间块…',
  '匹配今日优先级与任务量…',
  '✓ 考研节奏建议已就绪',
];

export function AiThoughtPill({ active = false, phases = DEFAULT_PHASES, idleText = 'Bento AI · 就绪' }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) {
      setIndex(0);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phases.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [active, phases.length]);

  const items = active ? phases : [idleText];

  return (
    <div className="bn-atp" role="status" aria-live="polite">
      <div className="bn-atp-in">
        <span className="bn-atp-dot" aria-hidden="true" />
        <div className="bn-atp-vp">
          <div
            className="bn-atp-tr"
            style={{ transform: `translateY(-${(active ? index : 0) * 16}px)` }}
          >
            {items.map((label, idx) => (
              <span key={`${label}-${idx}`}>{label}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * ScreenBench Free Motion 3: CopyButton (一键复制变态按钮)
 */
export function CopyButton({ text, label = '复制建议', okLabel = '已复制', className = '' }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (copied || !text) {
      return;
    }
    try {
      await navigator.clipboard?.writeText(String(text));
    } catch {
      // Fallback for restricted clipboard contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1450);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`bn-cp ${copied ? 'is-ok' : ''} ${className}`}
      aria-label={copied ? okLabel : label}
    >
      <span aria-hidden="true">{copied ? '✓' : '⧉'}</span>
      <span>{copied ? okLabel : label}</span>
    </button>
  );
}

/**
 * ScreenBench Free Motion 4: SixDotOrbit (六点轨道加载)
 */
export function SixDotOrbit({ className = '' }) {
  return (
    <div className={`bn-sdo ${className}`} aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <i key={i} style={{ '--i': i }} />
      ))}
    </div>
  );
}

/**
 * ScreenBench Free Motion 5: BreathOrb (呼吸引导光球)
 */
export function BreathOrb({ className = '' }) {
  return (
    <div className={`bn-bo ${className}`} aria-hidden="true">
      <i className="bn-bo-r2" />
      <i className="bn-bo-r1" />
      <b />
    </div>
  );
}

/**
 * ScreenBench Color Bento 原创 SVG 3D 沙漏与考研手记装饰图 (零外链依赖)
 */
export function BentoHourglassArt({ className = '' }) {
  return (
    <svg
      viewBox="0 0 160 140"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bnGlassBody" x1="42" y1="20" x2="120" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="55%" stopColor="#EAE6FF" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#C9BFFB" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="bnSand" x1="56" y1="68" x2="104" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5CA5C" />
          <stop offset="100%" stopColor="#E39D2E" />
        </linearGradient>
        <linearGradient id="bnPad" x1="20" y1="74" x2="90" y2="126" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D8EE2E" />
          <stop offset="100%" stopColor="#B8D418" />
        </linearGradient>
      </defs>
      {/* Floating study notebook card */}
      <g transform="rotate(-11 48 92)">
        <rect x="20" y="64" width="60" height="54" rx="14" fill="url(#bnPad)" />
        <rect x="29" y="76" width="32" height="6" rx="3" fill="#121214" fillOpacity="0.85" />
        <rect x="29" y="88" width="42" height="5" rx="2.5" fill="#121214" fillOpacity="0.35" />
        <rect x="29" y="98" width="26" height="5" rx="2.5" fill="#121214" fillOpacity="0.35" />
      </g>
      {/* 3D Hourglass */}
      <ellipse cx="96" cy="123" rx="36" ry="7" fill="#121214" fillOpacity="0.16" />
      <rect x="64" y="18" width="64" height="10" rx="5" fill="#121214" />
      <rect x="64" y="110" width="64" height="10" rx="5" fill="#121214" />
      <path
        d="M72 28H120C120 48 102 58 96 69C102 80 120 90 120 110H72C72 90 90 80 96 69C90 58 72 48 72 28Z"
        fill="url(#bnGlassBody)"
        stroke="#121214"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Top sand */}
      <path d="M81 42H111C108 50 100 57 96 63C92 57 84 50 81 42Z" fill="url(#bnSand)" />
      {/* Falling sand stream */}
      <line x1="96" y1="68" x2="96" y2="95" stroke="#E5A93B" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 3" />
      {/* Bottom sand mound */}
      <path d="M77 108C79 97 87 91 96 91C105 91 113 97 115 108H77Z" fill="url(#bnSand)" />
      {/* Sparkle badge */}
      <circle cx="136" cy="36" r="10" fill="#D8EE2E" />
      <path d="M136 30.5L137.7 34.3L141.5 36L137.7 37.7L136 41.5L134.3 37.7L130.5 36L134.3 34.3L136 30.5Z" fill="#121214" />
    </svg>
  );
}

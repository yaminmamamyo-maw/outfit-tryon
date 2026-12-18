import type { BodyProfile } from "@/lib/types";

/**
 * Faceless dress-form style silhouette that reflects height, weight and body shape.
 * Used only as a placeholder until a real photo or AI avatar exists.
 */
export default function Mannequin({ profile, className }: { profile: BodyProfile; className?: string }) {
  const { y, s, b, w, h, H, top } = geometry(profile);
  const cx = 100;
  const headR = H * 0.06;
  const torso = `M ${cx - s} ${y.shoulder}
    C ${cx - s} ${y.shoulder + 6}, ${cx - b} ${y.bust - 8}, ${cx - b} ${y.bust}
    C ${cx - b} ${y.bust + 12}, ${cx - w} ${y.waist - 10}, ${cx - w} ${y.waist}
    C ${cx - w} ${y.waist + 10}, ${cx - h} ${y.hip - 10}, ${cx - h} ${y.hip}
    L ${cx - h + 2} ${y.crotch} L ${cx + h - 2} ${y.crotch} L ${cx + h} ${y.hip}
    C ${cx + h} ${y.hip - 10}, ${cx + w} ${y.waist + 10}, ${cx + w} ${y.waist}
    C ${cx + w} ${y.waist - 10}, ${cx + b} ${y.bust + 12}, ${cx + b} ${y.bust}
    C ${cx + b} ${y.bust - 8}, ${cx + s} ${y.shoulder + 6}, ${cx + s} ${y.shoulder}
    Q ${cx} ${y.shoulder - 6} ${cx - s} ${y.shoulder} Z`;
  const leg = (d: -1 | 1) =>
    `M ${cx + d * h} ${y.hip}
     C ${cx + d * (h + 1)} ${y.hip + 30}, ${cx + d * h * 0.62} ${y.knee - 20}, ${cx + d * h * 0.55} ${y.knee}
     L ${cx + d * h * 0.34} ${y.ankle} L ${cx + d * 7} ${y.ankle} L ${cx + d * 5} ${y.knee} L ${cx + d * 2} ${y.crotch} L ${cx} ${y.crotch} Z`;
  const armW = 6 + (s - 30) * 0.25;
  const arm = (d: -1 | 1) => {
    const sx = cx + d * (s - 2);
    const ex = cx + d * (b + armW + 2);
    const wx = cx + d * (b + armW + 6);
    return `M ${sx} ${y.shoulder} Q ${ex + d * 6} ${y.shoulder + 4} ${wx + (d * armW) / 2} ${y.wrist}
            L ${wx - (d * armW) / 2} ${y.wrist} Q ${ex - d * armW} ${y.bust} ${cx + d * (b - 2)} ${y.bust + 6} Z`;
  };
  return (
    <svg viewBox={`0 ${top - 10} 200 ${H + 26}`} className={className} role="img" aria-label="Body silhouette">
      <defs>
        <linearGradient id="mq" x1="0" x2="1">
          <stop offset="0" stopColor="#cfc9c1" />
          <stop offset="0.5" stopColor="#e3ded7" />
          <stop offset="1" stopColor="#c7c1b8" />
        </linearGradient>
      </defs>
      <g fill="url(#mq)">
        <path d={leg(-1)} />
        <path d={leg(1)} />
        <path d={arm(-1)} />
        <path d={arm(1)} />
        <rect x={cx - headR * 0.35} y={y.head + headR * 0.7} width={headR * 0.7} height={y.shoulder - y.head - headR * 0.6} />
        <path d={torso} />
        <ellipse cx={cx} cy={y.head} rx={headR * 0.78} ry={headR} />
      </g>
      <g stroke="#a39c92" strokeWidth="0.6" strokeDasharray="2 3" fill="none">
        <line x1={cx - b - 18} x2={cx + b + 18} y1={y.bust} y2={y.bust} />
        <line x1={cx - w - 18} x2={cx + w + 18} y1={y.waist} y2={y.waist} />
        <line x1={cx - h - 18} x2={cx + h + 18} y1={y.hip} y2={y.hip} />
      </g>
    </svg>
  );
}

function geometry(p: BodyProfile) {
  const bmi = p.weightKg / (p.heightCm / 100) ** 2;
  const wf = Math.max(0.78, Math.min(1.5, bmi / 21));
  const sf = Math.sqrt(wf);
  const female = p.gender !== "male";
  let s = female ? 32 : 37, b = female ? 29 : 32, w = female ? 21 : 26, h = female ? 31 : 28;
  switch (p.shape) {
    case "hourglass": w *= 0.86; b *= 1.06; h *= 1.06; break;
    case "pear": h *= 1.14; s *= 0.93; b *= 0.96; break;
    case "apple": w *= 1.25; b *= 1.06; break;
    case "rectangle": w *= 1.1; h *= 0.95; break;
    case "inverted-triangle": s *= 1.14; b *= 1.06; h *= 0.9; break;
  }
  s *= sf; b *= wf; w *= wf; h *= wf;
  const H = 330 + ((Math.max(140, Math.min(200, p.heightCm)) - 140) / 60) * 90;
  const top = 434 - H;
  const at = (f: number) => top + f * H;
  return {
    H, top, s, b, w, h,
    y: { head: at(0.065), shoulder: at(0.175), bust: at(0.26), waist: at(0.38), wrist: at(0.5), hip: at(0.49), crotch: at(0.53), knee: at(0.73), ankle: at(0.955) },
  };
}

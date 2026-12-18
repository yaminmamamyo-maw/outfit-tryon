"use client";
import { useId } from "react";
import type { BodyProfile, Category } from "@/lib/types";

/**
 * Parametric 2D avatar built from height, weight and body shape.
 * Garments are "draped" by clipping the product photo to the body region it covers.
 * This is a quick visual preview; the AI try-on (FASHN) gives the photo-realistic result.
 */
export default function Avatar({
  profile,
  garment,
  className,
}: {
  profile: BodyProfile;
  garment?: { imageUrl: string; category: Category } | null;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const g = geometry(profile);
  const cx = 100;
  const { y, s, b, w, h, H, top } = g;

  const torso = `M ${cx - s} ${y.shoulder}
    C ${cx - s} ${y.shoulder + 6}, ${cx - b} ${y.bust - 8}, ${cx - b} ${y.bust}
    C ${cx - b} ${y.bust + 12}, ${cx - w} ${y.waist - 10}, ${cx - w} ${y.waist}
    C ${cx - w} ${y.waist + 10}, ${cx - h} ${y.hip - 10}, ${cx - h} ${y.hip}
    L ${cx - h + 2} ${y.crotch} L ${cx + h - 2} ${y.crotch} L ${cx + h} ${y.hip}
    C ${cx + h} ${y.hip - 10}, ${cx + w} ${y.waist + 10}, ${cx + w} ${y.waist}
    C ${cx + w} ${y.waist - 10}, ${cx + b} ${y.bust + 12}, ${cx + b} ${y.bust}
    C ${cx + b} ${y.bust - 8}, ${cx + s} ${y.shoulder + 6}, ${cx + s} ${y.shoulder}
    Q ${cx} ${y.shoulder - 6} ${cx - s} ${y.shoulder} Z`;

  const leg = (dir: -1 | 1) =>
    `M ${cx + dir * h} ${y.hip}
     C ${cx + dir * (h + 1)} ${y.hip + 30}, ${cx + dir * h * 0.62} ${y.knee - 20}, ${cx + dir * h * 0.55} ${y.knee}
     L ${cx + dir * h * 0.34} ${y.ankle} L ${cx + dir * 6} ${y.ankle}
     L ${cx + dir * 5} ${y.knee} L ${cx + dir * 2} ${y.crotch} L ${cx} ${y.crotch} Z`;

  const armW = 6 + (s - 30) * 0.25;
  const arm = (dir: -1 | 1, toY = y.wrist) => {
    const sx = cx + dir * (s - 2);
    const ex = cx + dir * (b + armW + 2);
    const t = (toY - y.shoulder) / (y.wrist - y.shoulder);
    const wx = cx + dir * (b + armW + 6);
    const endX = sx + (wx - sx) * t;
    return `M ${sx} ${y.shoulder} Q ${ex + dir * 6} ${y.shoulder + 4} ${endX + dir * armW / 2} ${toY}
            L ${endX - dir * armW / 2} ${toY} Q ${ex - dir * armW} ${y.bust} ${cx + dir * (b - 2)} ${y.bust + 6} Z`;
  };

  const skirt = `M ${cx - w - 2} ${y.waist} L ${cx + w + 2} ${y.waist} L ${cx + h * 1.45} ${y.knee + 6} L ${cx - h * 1.45} ${y.knee + 6} Z`;

  const regions: Record<Category, { paths: string[]; box: [number, number, number, number] }> = {
    top: {
      paths: [torsoUpTo(y.hip - 4), arm(-1, y.elbow), arm(1, y.elbow)],
      box: [cx - b - 24, y.shoulder - 6, (b + 24) * 2, y.hip - y.shoulder + 4],
    },
    outer: {
      paths: [torsoUpTo(y.hip + 6), arm(-1), arm(1)],
      box: [cx - b - 28, y.shoulder - 6, (b + 28) * 2, y.hip - y.shoulder + 14],
    },
    bottom: {
      paths: [`M ${cx - w - 1} ${y.waist} L ${cx + w + 1} ${y.waist} L ${cx + h + 1} ${y.hip} L ${cx + h} ${y.crotch} L ${cx - h} ${y.crotch} L ${cx - h - 1} ${y.hip} Z`, leg(-1), leg(1)],
      box: [cx - h - 4, y.waist, (h + 4) * 2, y.ankle - y.waist],
    },
    dress: {
      paths: [torsoUpTo(y.waist + 2), skirt],
      box: [cx - h * 1.5, y.shoulder - 6, h * 3, y.knee + 12 - y.shoulder],
    },
    other: {
      paths: [torsoUpTo(y.hip)],
      box: [cx - b - 10, y.shoulder, (b + 10) * 2, y.hip - y.shoulder],
    },
  };

  function torsoUpTo(bottomY: number) {
    // Clip the torso silhouette at a given y using a rectangle intersection trick: draw torso, the clipPath
    // below intersects it with a rect via nested clipPath.
    return `${torso}|${bottomY}`;
  }

  const region = garment ? regions[garment.category] : null;
  const skin = profile.skinTone;
  const hair = profile.hairColor;
  const shade = "rgba(0,0,0,0.08)";
  const headR = H * 0.062;

  return (
    <svg viewBox={`0 0 200 ${top + H + 12}`} className={className} role="img" aria-label="Your avatar">
      <defs>
        {region && (
          <clipPath id={`clip-${uid}`}>
            {region.paths.map((p, i) => {
              const [d, cut] = p.split("|");
              if (!cut) return <path key={i} d={d} />;
              return (
                <path
                  key={i}
                  d={d}
                  clipPath={`url(#cut-${uid}-${i})`}
                />
              );
            })}
          </clipPath>
        )}
        {region &&
          region.paths.map((p, i) => {
            const cut = p.split("|")[1];
            return cut ? (
              <clipPath id={`cut-${uid}-${i}`} key={i}>
                <rect x="0" y="0" width="200" height={Number(cut)} />
              </clipPath>
            ) : null;
          })}
      </defs>

      {/* back hair */}
      <ellipse cx={cx} cy={y.head + headR * 0.3} rx={headR * 1.15} ry={headR * (profile.gender === "male" ? 1.05 : 1.6)} fill={hair} />
      {/* legs */}
      <path d={leg(-1)} fill={skin} />
      <path d={leg(1)} fill={skin} />
      <ellipse cx={cx - h * 0.3} cy={y.ankle + 5} rx={8} ry={4} fill="#3a3a3a" />
      <ellipse cx={cx + h * 0.3} cy={y.ankle + 5} rx={8} ry={4} fill="#3a3a3a" />
      {/* arms */}
      <path d={arm(-1)} fill={skin} />
      <path d={arm(1)} fill={skin} />
      {/* neck + torso */}
      <rect x={cx - headR * 0.38} y={y.head + headR * 0.7} width={headR * 0.76} height={y.shoulder - y.head - headR * 0.6} fill={skin} />
      <path d={torso} fill={skin} />
      {/* default underwear, kept where the garment does not cover */}
      <g fill="#e7e2f3" stroke={shade}>
        {(!garment || garment.category === "top" || garment.category === "other") && (
          <path d={`M ${cx - w - 1} ${y.hip - 8} L ${cx + w + 1} ${y.hip - 8} L ${cx + h} ${y.crotch} L ${cx - h} ${y.crotch} Z`} />
        )}
        {(!garment || garment.category === "bottom") && (
          <path d={`M ${cx - b + 2} ${y.bust - 8} L ${cx + b - 2} ${y.bust - 8} L ${cx + b - 3} ${y.bust + 8} L ${cx - b + 3} ${y.bust + 8} Z`} />
        )}
      </g>
      {/* garment */}
      {garment && region && (
        <g clipPath={`url(#clip-${uid})`}>
          <rect x="0" y="0" width="200" height={top + H + 12} fill="#ddd" />
          <image
            href={garment.imageUrl}
            x={region.box[0]}
            y={region.box[1]}
            width={region.box[2]}
            height={region.box[3]}
            preserveAspectRatio="xMidYMid slice"
          />
        </g>
      )}
      {/* head */}
      <ellipse cx={cx} cy={y.head} rx={headR * 0.82} ry={headR} fill={skin} />
      <path
        d={`M ${cx - headR * 0.9} ${y.head - headR * 0.1} Q ${cx} ${y.head - headR * 1.6} ${cx + headR * 0.9} ${y.head - headR * 0.1} Q ${cx + headR * 0.3} ${y.head - headR * 0.75} ${cx - headR * 0.9} ${y.head - headR * 0.1} Z`}
        fill={hair}
      />
      <circle cx={cx - headR * 0.3} cy={y.head + headR * 0.05} r={1.6} fill="#222" />
      <circle cx={cx + headR * 0.3} cy={y.head + headR * 0.05} r={1.6} fill="#222" />
      <path d={`M ${cx - 4} ${y.head + headR * 0.45} Q ${cx} ${y.head + headR * 0.6} ${cx + 4} ${y.head + headR * 0.45}`} stroke="#9b4a3c" strokeWidth={1.2} fill="none" />
    </svg>
  );
}

function geometry(p: BodyProfile) {
  const bmi = p.weightKg / (p.heightCm / 100) ** 2;
  const wf = Math.max(0.78, Math.min(1.5, bmi / 21));
  const sf = Math.sqrt(wf);
  const female = p.gender !== "male";
  let s = female ? 32 : 37;
  let b = female ? 29 : 32;
  let w = female ? 21 : 26;
  let h = female ? 31 : 28;
  switch (p.shape) {
    case "hourglass": w *= 0.86; b *= 1.06; h *= 1.06; break;
    case "pear": h *= 1.14; s *= 0.93; b *= 0.96; break;
    case "apple": w *= 1.25; b *= 1.06; break;
    case "rectangle": w *= 1.1; h *= 0.95; break;
    case "inverted-triangle": s *= 1.14; b *= 1.06; h *= 0.9; break;
  }
  s *= sf; b *= wf; w *= wf; h *= wf;

  // Height: 140 cm -> 330 px, 200 cm -> 420 px (relative, so taller people look taller).
  const H = 330 + ((Math.max(140, Math.min(200, p.heightCm)) - 140) / 60) * 90;
  const top = 434 - H; // keep feet on the same baseline
  const at = (f: number) => top + f * H;
  return {
    H, top, s, b, w, h,
    y: {
      head: at(0.065),
      shoulder: at(0.175),
      bust: at(0.26),
      elbow: at(0.37),
      waist: at(0.38),
      wrist: at(0.5),
      hip: at(0.49),
      crotch: at(0.53),
      knee: at(0.73),
      ankle: at(0.955),
    },
  };
}

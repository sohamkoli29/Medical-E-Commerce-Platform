import type { DosageForm } from "@/types/medicine";
import { cn } from "@/lib/utils";

/**
 * Generated product packaging, drawn as SVG so every product gets a realistic,
 * distinct pack shot with its own name and strength printed on it, without
 * depending on (or impersonating) real brand photography.
 *
 *   TABLET / CAPSULE → carton with a blister strip in front
 *   SYRUP            → amber bottle with a printed label
 *   OINTMENT         → crimped tube with its carton behind
 *   DROPS            → dropper bottle
 */

interface PackShotProps {
  name: string;
  strength: string;
  brand?: string;
  form?: DosageForm;
  /** Falls back to reading the form from the v1 placeholder path, e.g. /medicines/syrup.svg */
  imageUrl?: string;
  rx?: boolean;
  className?: string;
}

// Pharma-carton colours: saturated enough to read as print, never neon.
const TONES = ["#d2452f", "#1f6fd1", "#138a63", "#e08a14", "#7d4cc4", "#0e8f9c", "#c2397a", "#3d5a80"];

function toneFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length] ?? "#1f6fd1";
}

const FORM_FROM_PATH: Record<string, DosageForm> = {
  tablet: "TABLET",
  capsule: "CAPSULE",
  syrup: "SYRUP",
  ointment: "OINTMENT",
  drops: "DROPS",
};

export function formFromImage(imageUrl?: string): DosageForm {
  const key = imageUrl?.match(/\/medicines\/(\w+)\.svg$/)?.[1] ?? "";
  return FORM_FROM_PATH[key] ?? "TABLET";
}

/** "Paracetamol 500 mg Tablets" → "Paracetamol": the strength and form are printed separately. */
function shortName(name: string, strength: string) {
  const firstStrength = strength.split(/[,/]/)[0]?.trim() ?? "";
  return (
    name
      .replace(firstStrength, "")
      .replace(/\b(tablets?|capsules?|chewable|syrup|suspension|lotion|cream|gel|ointment|drops|ready-to-drink)\b/gi, "")
      .replace(/[,()]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || name
  );
}

/** Greedy word wrap for SVG text (no native wrapping in SVG). */
function wrap(text: string, max: number, lines: number) {
  const words = text.split(" ");
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      out.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > lines) {
    const kept = out.slice(0, lines);
    kept[lines - 1] = `${kept[lines - 1]?.slice(0, max - 1)}…`;
    return kept;
  }
  return out;
}

const FONT = "Inter, Arial, Helvetica, sans-serif";

function Label({ x, y, w, lines, strength, tone, size = 13 }: { x: number; y: number; w: number; lines: string[]; strength: string; tone: string; size?: number }) {
  const cx = x + w / 2;
  return (
    <g fontFamily={FONT} textAnchor="middle">
      {lines.map((l, i) => (
        <text key={i} x={cx} y={y + i * (size + 2)} fontSize={size} fontWeight={800} fill="#18212f">
          {l}
        </text>
      ))}
      <text x={cx} y={y + lines.length * (size + 2) + 3} fontSize={size - 3} fontWeight={700} fill={tone}>
        {strength}
      </text>
    </g>
  );
}

function RxMark({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width={20} height={14} rx={2} fill="#d62f24" />
      <text x={x + 10} y={y + 10.5} fontSize={9} fontWeight={800} fill="#fff" textAnchor="middle" fontFamily={FONT}>
        Rx
      </text>
    </g>
  );
}

function Carton({ x, y, w, h, tone, brand, lines, strength, rx, unit }: { x: number; y: number; w: number; h: number; tone: string; brand: string; lines: string[]; strength: string; rx?: boolean; unit: string }) {
  const d = 16; // depth of the 3/4 view
  return (
    <g>
      {/* side and top faces */}
      <path d={`M${x + w} ${y} l${d} ${-d * 0.6} v${h} l${-d} ${d * 0.6} z`} fill="#d9dee5" />
      <path d={`M${x} ${y} l${d} ${-d * 0.6} h${w} l${-d} ${d * 0.6} z`} fill="#eef1f4" />
      {/* front face */}
      <rect x={x} y={y} width={w} height={h} fill="#fff" stroke="#d5dbe3" />
      <rect x={x} y={y} width={w} height={22} fill={tone} />
      <text x={x + 8} y={y + 14.5} fontSize={8.5} fontWeight={700} fill="#fff" fontFamily={FONT}>
        {brand}
      </text>
      <path d={`M${x} ${y + h - 10} h${w} v10 h${-w} z`} fill={tone} opacity={0.9} />
      <path d={`M${x} ${y + h - 14} h${w}`} stroke={tone} strokeWidth={1.5} opacity={0.5} />
      <Label x={x} y={y + 44} w={w} lines={lines} strength={strength} tone={tone} />
      <text x={x + w - 8} y={y + h - 19} fontSize={7.5} fill="#5d6878" textAnchor="end" fontFamily={FONT}>
        {unit}
      </text>
      {rx && <RxMark x={x + w - 24} y={y + 4} />}
    </g>
  );
}

function Blister({ x, y, capsule, tone }: { x: number; y: number; capsule: boolean; tone: string }) {
  const pockets = [];
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 5; c++) {
      const px = x + 12 + c * 19;
      const py = y + 11 + r * 19;
      pockets.push(
        capsule ? (
          <g key={`${r}${c}`}>
            <rect x={px - 7} y={py - 4} width={14} height={8} rx={4} fill="#fff" stroke="#b7c0cb" strokeWidth={0.8} />
            <path d={`M${px} ${py - 4} h3 a4 4 0 0 1 0 8 h-3 z`} fill={tone} opacity={0.85} />
          </g>
        ) : (
          <g key={`${r}${c}`}>
            <circle cx={px} cy={py} r={6.5} fill="#f8fafc" stroke="#b7c0cb" strokeWidth={0.8} />
            <circle cx={px - 1.5} cy={py - 1.5} r={2} fill="#fff" />
          </g>
        ),
      );
    }
  return (
    <g transform={`rotate(-9 ${x} ${y})`}>
      <rect x={x} y={y} width={100} height={42} rx={3} fill="url(#foil)" stroke="#aeb7c2" strokeWidth={0.8} />
      {pockets}
    </g>
  );
}

export function PackShot({ name, strength, brand = "Dawa", form, imageUrl, rx, className }: PackShotProps) {
  const kind = form ?? formFromImage(imageUrl);
  const tone = toneFor(name);
  const label = shortName(name, strength);
  const rawStrength = strength.split(",")[0]?.trim() ?? strength;
  const firstStrength = rawStrength.length > 18 ? `${rawStrength.slice(0, 17)}…` : rawStrength;
  const volume = strength.match(/(\d+\s?(ml|g))\b/i)?.[1] ?? "";

  return (
    <svg viewBox="0 0 240 200" role="img" aria-label={`${name} pack`} className={cn("h-full w-full", className)}>
      <defs>
        <linearGradient id="foil" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f4f6f8" />
          <stop offset="0.5" stopColor="#d6dce3" />
          <stop offset="1" stopColor="#eef1f4" />
        </linearGradient>
        <linearGradient id="amber" x1="0" x2="1">
          <stop offset="0" stopColor="#7a3b0e" />
          <stop offset="0.45" stopColor="#b8651f" />
          <stop offset="1" stopColor="#6b3009" />
        </linearGradient>
        <radialGradient id="shadow">
          <stop offset="0" stopColor="#18212f" stopOpacity="0.18" />
          <stop offset="1" stopColor="#18212f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="122" cy="182" rx="86" ry="9" fill="url(#shadow)" />

      {(kind === "TABLET" || kind === "CAPSULE") && (
        <>
          <Carton x={70} y={34} w={112} h={136} tone={tone} brand={brand} lines={wrap(label, 12, 3)} strength={firstStrength} rx={rx} unit={kind === "CAPSULE" ? "10 capsules" : "10 tablets"} />
          <Blister x={30} y={142} capsule={kind === "CAPSULE"} tone={tone} />
        </>
      )}

      {kind === "SYRUP" && (
        <g>
          <rect x={98} y={20} width={44} height={24} rx={3} fill="#f8fafc" stroke="#c9d0da" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${102 + i * 7} 22 v20`} stroke="#d5dbe3" />
          ))}
          <path d="M104 44 h32 v10 c22 8 30 22 30 40 v76 a8 8 0 0 1 -8 8 h-76 a8 8 0 0 1 -8 -8 v-76 c0 -18 8 -32 30 -40 z" fill="url(#amber)" />
          <path d="M86 86 c2 -10 6 -16 14 -22" stroke="#fff" strokeOpacity={0.35} strokeWidth={4} fill="none" strokeLinecap="round" />
          <rect x={78} y={96} width={84} height={70} rx={3} fill="#fff" />
          <rect x={78} y={96} width={84} height={14} fill={tone} />
          <text x={120} y={106} fontSize={7.5} fontWeight={700} fill="#fff" textAnchor="middle" fontFamily={FONT}>
            {brand}
          </text>
          <Label x={78} y={124} w={84} lines={wrap(label, 12, 2)} strength={volume || firstStrength} tone={tone} size={11} />
          {rx && <RxMark x={82} y={148} />}
        </g>
      )}

      {kind === "OINTMENT" && (
        <g>
          {/* carton behind */}
          <g transform="rotate(-4 150 100)">
            <rect x={128} y={36} width={78} height={118} fill="#fff" stroke="#d5dbe3" />
            <rect x={128} y={36} width={78} height={16} fill={tone} />
            <rect x={128} y={144} width={78} height={10} fill={tone} opacity={0.9} />
          </g>
          {/* tube */}
          <g transform="rotate(-18 110 130)">
            <path d="M34 108 h132 l10 6 v28 l-10 6 h-132 z" fill="#fbfcfd" stroke="#c9d0da" />
            <path d="M28 106 h8 v44 h-8 z" fill="#dde3ea" stroke="#c9d0da" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M29 ${110 + i * 10} h6`} stroke="#b7c0cb" />
            ))}
            <rect x={176} y={116} width={18} height={24} rx={2} fill={tone} />
            <rect x={44} y={108} width={112} height={8} fill={tone} />
            <text x={100} y={130} fontSize={11} fontWeight={800} fill="#18212f" textAnchor="middle" fontFamily={FONT}>
              {wrap(label, 16, 1)[0] ?? label}
            </text>
            <text x={100} y={142} fontSize={8.5} fontWeight={700} fill={tone} textAnchor="middle" fontFamily={FONT}>
              {firstStrength}
            </text>
          </g>
          {rx && <RxMark x={134} y={130} />}
        </g>
      )}

      {kind === "DROPS" && (
        <g>
          <path d="M114 14 h12 l4 30 h-20 z" fill={tone} />
          <rect x={102} y={44} width={36} height={20} rx={3} fill={tone} />
          <path d="M88 64 h64 a10 10 0 0 1 10 10 v94 a8 8 0 0 1 -8 8 h-68 a8 8 0 0 1 -8 -8 v-94 a10 10 0 0 1 10 -10 z" fill="#fbfcfd" stroke="#c9d0da" />
          <rect x={84} y={90} width={72} height={64} fill="#fff" stroke="#e2e6ec" />
          <rect x={84} y={90} width={72} height={12} fill={tone} />
          <text x={120} y={99} fontSize={6.5} fontWeight={700} fill="#fff" textAnchor="middle" fontFamily={FONT}>
            {brand}
          </text>
          <Label x={84} y={116} w={72} lines={wrap(label, 11, 2)} strength={volume || firstStrength} tone={tone} size={9.5} />
          {rx && <RxMark x={88} y={138} />}
        </g>
      )}
    </svg>
  );
}

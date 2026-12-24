import { useEffect, useMemo, useState } from "react";

const TOP_TEXT = "UNIVERSITY OF LUCKNOW";
const BOTTOM_TEXT = "ESTABLISHED 1920";

const WIDE = "MW";
const NARROW = "IJ";
const LIGHT = "LTFY1";

function charWeight(ch: string) {
  if (ch === " ") return 0.42;
  if (WIDE.includes(ch)) return 1.34;
  if (NARROW.includes(ch)) return 0.42;
  if (LIGHT.includes(ch)) return 0.82;
  return 1;
}

let ctx: CanvasRenderingContext2D | null = null;
function measure(text: string, font: string): number[] {
  try {
    if (!ctx) ctx = document.createElement("canvas").getContext("2d");
    if (ctx) {
      ctx.font = font;
      return Array.from(text).map((c) => ctx!.measureText(c).width);
    }
  } catch {
    /* fall through */
  }
  return Array.from(text).map(charWeight);
}

type Arc = { ch: string; angle: number; offset: number };

function buildArc(text: string, font: string, spread: number, dir: "top" | "bottom"): Arc[] {
  const widths = measure(text, font);
  const total = widths.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return Array.from(text).map((ch, i) => {
    const frac = (acc + widths[i] / 2) / total;
    acc += widths[i];
    const angle = dir === "top" ? (frac - 0.5) * spread : (0.5 - frac) * spread;
    return { ch, angle, offset: 0 };
  });
}

type Props = { size: number; logo?: string | null };

/**
 * Hand-drawn University of Lucknow seal: double rule circle, shield with
 * rising sun + open book, and the university name arched over the crest.
 * The arched lettering is real HTML text (rotated per glyph) so it keeps the
 * chosen typeface in both the live preview and the exported PDF.
 */
export function Crest({ size, logo }: Props) {
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.load) {
      fonts
        .load('600 12px "Barlow Condensed"')
        .then(() => fonts.ready)
        .then(() => alive && setFontTick((t) => t + 1))
        .catch(() => undefined);
    }
    return () => {
      alive = false;
    };
  }, []);

  const u = (n: number) => (n / 200) * size;
  const topFont = `600 ${u(11.5).toFixed(2)}px "Barlow Condensed", sans-serif`;
  const botFont = `600 ${u(9.4).toFixed(2)}px "Barlow Condensed", sans-serif`;

  const top = useMemo(
    () => buildArc(TOP_TEXT, topFont, 122, "top"),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [topFont, fontTick, size],
  );
  const bottom = useMemo(
    () => buildArc(BOTTOM_TEXT, botFont, 96, "bottom"),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [botFont, fontTick, size],
  );

  const rays = [];
  for (let i = 0; i < 9; i++) {
    const th = ((180 + i * 22.5) * Math.PI) / 180;
    rays.push(
      <line
        key={i}
        x1={100 + Math.cos(th) * 24}
        y1={116 + Math.sin(th) * 24}
        x2={100 + Math.cos(th) * 30}
        y2={116 + Math.sin(th) * 30}
        stroke="#111"
        strokeWidth={2.4}
        strokeLinecap="round"
      />,
    );
  }

  const glyph = (a: Arc, dir: "top" | "bottom", r: number, fs: number) => (
    <span
      key={`${dir}-${a.angle}-${a.ch}`}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        whiteSpace: "pre",
        lineHeight: 1,
        fontWeight: 600,
        fontSize: fs,
        fontFamily: '"Barlow Condensed", sans-serif',
        letterSpacing: 0,
        transform: `translate(-50%, -50%) rotate(${a.angle.toFixed(3)}deg) translateY(${
          dir === "top" ? -r : r
        }px)`,
      }}
    >
      {a.ch}
    </span>
  );

  return (
    <div
      role="img"
      aria-label="University of Lucknow emblem"
      style={{ position: "relative", width: size, height: size }}
    >
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        role="img"
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        <circle cx="100" cy="100" r="95" fill="none" stroke="#111" strokeWidth="2.6" />
        <circle cx="100" cy="100" r="87.5" fill="none" stroke="#111" strokeWidth="1" />

        {logo ? null : (
          <>
            <path
              d="M100 40 L148 55 V100 c0 30 -20 52 -48 62 c-28 -10 -48 -32 -48 -62 V55 Z"
              fill="none"
              stroke="#111"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M100 47 L142 60 V100 c0 26 -17 45 -42 55 c-25 -10 -42 -29 -42 -55 V60 Z"
              fill="none"
              stroke="#111"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            {/* rising sun */}
            <path d="M79 116 A21 21 0 0 1 121 116 Z" fill="#111" />
            {rays}
            <line x1="73" y1="117.5" x2="127" y2="117.5" stroke="#111" strokeWidth="2.4" strokeLinecap="round" />
            {/* open book */}
            <path
              d="M72 128 C81 122 92 122 100 127 C108 122 119 122 128 128 L128 140 C119 135 108 135 100 139 C92 135 81 135 72 140 Z"
              fill="none"
              stroke="#111"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <line x1="100" y1="127" x2="100" y2="139" stroke="#111" strokeWidth="1.6" />
          </>
        )}
      </svg>

      {logo ? (
        <img
          src={logo}
          alt="University logo"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            maxWidth: u(150),
            maxHeight: u(150),
            objectFit: "contain",
            display: "block",
          }}
        />
      ) : null}

      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {top.map((a) => glyph(a, "top", u(72), u(11.5)))}
        {bottom.map((a) => glyph(a, "bottom", u(76), u(9.4)))}
      </div>
    </div>
  );
}

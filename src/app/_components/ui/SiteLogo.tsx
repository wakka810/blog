"use client";
import { useId } from "react";
import { cn } from "cn";

type Props = {
  className?: string;
};

/**
 * 青空写真 (sky.webp) をローマン太字にクリップしたSVGロゴ。
 * CSSの text-stroke によるジャギーを避け、ベクター描画で滑らかなエッジを保つ。
 */
const SiteLogo: React.FC<Props> = (props) => {
  const { className } = props;
  const uid = useId().replace(/:/g, "");
  const patternId = `logo-sky-${uid}`;
  const gradId = `logo-tint-${uid}`;
  const shadowId = `logo-shadow-${uid}`;

  return (
    <svg
      viewBox="0 0 260 56"
      role="img"
      aria-label="wakka.log"
      textRendering="geometricPrecision"
      shapeRendering="geometricPrecision"
      className={cn(
        "block h-auto w-[210px] select-none sm:w-[232px]",
        className,
      )}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#002b70" stopOpacity="0.78" />
          <stop offset="55%" stopColor="#0066c4" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1c9ae8" stopOpacity="0.22" />
        </linearGradient>

        <pattern
          id={patternId}
          patternUnits="userSpaceOnUse"
          width="260"
          height="56"
        >
          <image
            href="/images/sky.webp"
            x="0"
            y="-14"
            width="260"
            height="92"
            preserveAspectRatio="xMidYMid slice"
          />
          <rect width="260" height="56" fill={`url(#${gradId})`} />
        </pattern>

        <filter id={shadowId} x="-8%" y="-15%" width="118%" height="140%">
          <feDropShadow
            dx="1"
            dy="1.5"
            stdDeviation="1.1"
            floodColor="#0d2d2d"
            floodOpacity="0.34"
          />
        </filter>
      </defs>

      <text
        x="6"
        y="42"
        fontSize="44"
        fontWeight="700"
        letterSpacing="-0.5"
        style={{ fontFamily: "var(--font-roman)" }}
        fill="#ffffff"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinejoin="round"
        paintOrder="stroke"
        filter={`url(#${shadowId})`}
      >
        wakka.log
      </text>
      <text
        x="6"
        y="42"
        fontSize="44"
        fontWeight="700"
        letterSpacing="-0.5"
        style={{ fontFamily: "var(--font-roman)" }}
        fill={`url(#${patternId})`}
        stroke="#0a2d5c"
        strokeWidth="0.75"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        wakka.log
      </text>
    </svg>
  );
};

export default SiteLogo;

"use client";

import { Box, CarIcon } from "@opalacorp/ametista";

interface BrandLogoProps {
  brand: string;
  size?: "sm" | "md" | "lg";
}

function normalizeBrand(brand: string): string {
  return brand
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

const SIZE_CLASSES = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-14 w-14 text-base",
  lg: "h-20 w-20 text-xl",
} as const;

const SVG_SIZES = {
  sm: "h-4 w-4",
  md: "h-9 w-9",
  lg: "h-12 w-12",
} as const;

/**
 * Clean monochrome/vector emblem for major automotive brands sold in Brazil.
 * Falls back to the Ametista CarIcon for any other brand.
 */
export function BrandBadge({ brand, size = "md" }: BrandLogoProps) {
  const key = normalizeBrand(brand);
  const svgClass = SVG_SIZES[size];

  let mark: React.ReactNode;

  if (key.includes("hyundai")) {
    mark = (
      <svg viewBox="0 0 64 40" className={svgClass} fill="none" aria-hidden="true">
        <ellipse cx="32" cy="20" rx="28" ry="15" stroke="currentColor" strokeWidth="3.5" />
        <path
          d="M19 31L27 9M37 31L45 9M22 21.5C27 18.5 36 18.5 41 19"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  } else if (key.includes("ford")) {
    mark = (
      <svg viewBox="0 0 64 36" className={svgClass} fill="none" aria-hidden="true">
        <ellipse cx="32" cy="18" rx="28" ry="13" stroke="currentColor" strokeWidth="3" />
        <text
          x="32"
          y="22.5"
          textAnchor="middle"
          fill="currentColor"
          fontSize="14"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="Georgia, serif"
        >
          Ford
        </text>
      </svg>
    );
  } else if (key.includes("fiat")) {
    mark = (
      <svg viewBox="0 0 64 40" className={svgClass} fill="none" aria-hidden="true">
        <path
          d="M10 30L14 10M21 30L25 10M30 30L34 10M39 30L43 10M48 30L52 10"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </svg>
    );
  } else if (key.includes("renault")) {
    mark = (
      <svg viewBox="0 0 48 56" className={svgClass} fill="none" aria-hidden="true">
        <polygon points="24,4 42,28 24,52 6,28" stroke="currentColor" strokeWidth="3.5" />
        <polygon points="24,14 34,28 24,42 14,28" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    );
  } else if (key.includes("volkswagen") || key === "vw") {
    mark = (
      <svg viewBox="0 0 48 48" className={svgClass} fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="3.5" />
        <path
          d="M12 13L21 30L24 23L27 30L36 13M16 9L24 24L32 9M14 25L21 39L24 32L27 39L34 25"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  } else if (key.includes("chevrolet") || key === "gm") {
    mark = (
      <svg viewBox="0 0 64 32" className={svgClass} fill="none" aria-hidden="true">
        <path
          d="M6 12H24V6H40V12H58L54 20H40V26H24V20H10L6 12Z"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  } else if (key.includes("toyota")) {
    mark = (
      <svg viewBox="0 0 64 40" className={svgClass} fill="none" aria-hidden="true">
        <ellipse cx="32" cy="20" rx="26" ry="15" stroke="currentColor" strokeWidth="3" />
        <ellipse cx="32" cy="20" rx="9" ry="14" stroke="currentColor" strokeWidth="2.8" />
        <ellipse cx="32" cy="14" rx="18" ry="6" stroke="currentColor" strokeWidth="2.8" />
      </svg>
    );
  } else if (key.includes("honda")) {
    mark = (
      <svg viewBox="0 0 48 48" className={svgClass} fill="none" aria-hidden="true">
        <rect x="6" y="8" width="36" height="32" rx="8" stroke="currentColor" strokeWidth="3.2" />
        <path
          d="M15 14L17 34M33 14L31 34M16.5 24H31.5"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  } else if (key.includes("jeep")) {
    mark = (
      <svg viewBox="0 0 64 32" className={svgClass} fill="none" aria-hidden="true">
        <text
          x="32"
          y="22"
          textAnchor="middle"
          fill="currentColor"
          fontSize="18"
          fontWeight="800"
          letterSpacing="1.5"
        >
          Jeep
        </text>
      </svg>
    );
  } else if (key.includes("nissan")) {
    mark = (
      <svg viewBox="0 0 64 40" className={svgClass} fill="none" aria-hidden="true">
        <circle cx="32" cy="20" r="14" stroke="currentColor" strokeWidth="3" />
        <rect
          x="6"
          y="15"
          width="52"
          height="10"
          rx="2"
          fill="currentColor"
          opacity="0.2"
          stroke="currentColor"
          strokeWidth="2.5"
        />
      </svg>
    );
  } else {
    mark = (
      <CarIcon
        className={size === "sm" ? "h-4 w-4" : size === "lg" ? "h-10 w-10" : "h-7 w-7"}
        aria-hidden="true"
      />
    );
  }

  return (
    <Box
      role="img"
      className={`flex shrink-0 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/95 text-red-500 shadow-inner ${SIZE_CLASSES[size]}`}
      title={brand}
      aria-label={`Marca ${brand}`}
    >
      {mark}
    </Box>
  );
}

import React from "react";

interface BrandMarkProps {
  variant?: "light" | "dark";
  className?: string;
}

export function BrandMark({ variant = "light", className = "" }: BrandMarkProps) {
  const isDarkSurface = variant === "dark";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="12"
          fill={isDarkSurface ? "#FAF7F1" : "#191817"}
        />
        <path
          d="M10.5 25.2C10.5 19.0144 15.5144 14 21.7 14C26.5844 14 30.7393 17.1277 32.273 21.49"
          stroke={isDarkSurface ? "#E66B50" : "#F3B34F"}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M22.2 8.2L13.8 21.6H20.3L17.4 31.8L27.2 18.2H20.4L22.2 8.2Z"
          fill="url(#fbMarkGrad)"
        />
        <defs>
          <linearGradient
            id="fbMarkGrad"
            x1="13.8"
            y1="8.2"
            x2="27.2"
            y2="31.8"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#F3B34F" />
            <stop offset="1" stopColor="#E66B50" />
          </linearGradient>
        </defs>
      </svg>

      <span
        className={`font-display text-[21px] font-extrabold tracking-[-0.03em] leading-none ${
          isDarkSurface ? "text-[#FAF7F1]" : "text-[#191817]"
        }`}
      >
        Food<span className="text-[#E66B50]">Bliz</span>
      </span>
    </span>
  );
}

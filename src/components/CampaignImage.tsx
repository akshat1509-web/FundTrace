"use client";

import React, { useState } from "react";

interface CampaignImageProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * A client-side image component with graceful error fallback.
 * If the image fails to load, it renders a styled placeholder
 * with the campaign title initials and a gradient background,
 * preventing any broken-image browser UI from ever appearing.
 */
export function CampaignImage({ src, alt, className = "" }: CampaignImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    // Extract up to 2 initials from the alt text for the placeholder
    const initials = alt
      .split(" ")
      .filter((w) => w.length > 0)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");

    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-2 text-white/70">
          <div className="h-14 w-14 rounded-full bg-white/10 flex items-center justify-center text-xl font-bold tracking-wider">
            {initials}
          </div>
          <span className="text-xs font-medium text-white/50 max-w-[200px] text-center line-clamp-2">
            {alt}
          </span>
        </div>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
    />
  );
}

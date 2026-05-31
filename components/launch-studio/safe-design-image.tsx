"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function SafeDesignImage({
  src,
  alt,
  className,
  fallbackClassName
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-[1.2rem] border border-white/20 bg-black/10 text-current",
          fallbackClassName
        )}
        aria-label={`${alt} placeholder`}
      >
        <ImageIcon className="h-6 w-6 opacity-70" aria-hidden="true" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      crossOrigin="anonymous"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

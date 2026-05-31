"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { cn } from "@/lib/utils";

function initials(name?: string | null, email?: string | null) {
  const source = name || email || "LaunchForge";
  const parts = source
    .trim()
    .split(/\s|@/)
    .filter(Boolean)
    .slice(0, 2);

  return parts.map((part) => part[0]?.toUpperCase()).join("") || "LF";
}

export function ProfileAvatar({
  src,
  name,
  email,
  className,
  fallbackClassName,
  imageClassName
}: {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  className?: string;
  fallbackClassName?: string;
  imageClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const safeSrc = typeof src === "string" && src.trim().length > 0 ? src.trim() : "";
  const label = name || email || "LaunchForge profile";

  if (safeSrc && !failed) {
    return (
      <span
        className={cn(
          "grid shrink-0 place-items-center overflow-hidden rounded-full border border-[rgba(185,155,85,0.28)] bg-[rgba(255,248,236,0.78)]",
          className
        )}
      >
        <img
          src={safeSrc}
          alt={`${label} profile image`}
          className={cn("h-full w-full object-cover", imageClassName)}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full border border-[rgba(185,155,85,0.3)] bg-[rgba(236,215,163,0.36)] text-xs font-bold text-[var(--gold-deep)]",
        className,
        fallbackClassName
      )}
      aria-label={`${label} initials`}
    >
      {initials(name, email)}
    </span>
  );
}

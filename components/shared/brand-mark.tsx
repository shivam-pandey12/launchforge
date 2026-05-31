/* eslint-disable @next/next/no-img-element */

import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  imageClassName
}: {
  className?: string;
  imageClassName?: string;
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-[rgba(199,156,69,0.32)] bg-[rgba(255,248,236,0.88)] shadow-[0_12px_32px_rgba(155,113,48,0.14)]",
        className
      )}
    >
      <img
        src="/launchforge-logo.png"
        alt="LaunchForge logo"
        className={cn("h-full w-full object-cover", imageClassName)}
      />
    </span>
  );
}

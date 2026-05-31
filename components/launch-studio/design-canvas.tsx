"use client";

import { forwardRef } from "react";
import { BadgeCheck, Sparkles } from "lucide-react";
import { getCanvasPreset } from "@/lib/launch-studio/formats";
import { getLaunchTemplate } from "@/lib/launch-studio/templates";
import type { LaunchDesignFormValues } from "@/lib/launch-studio/types";
import { safeColor } from "@/lib/launch-studio/utils";
import { cn } from "@/lib/utils";
import { SafeDesignImage } from "./safe-design-image";

function fullText(value: string | undefined, fallback = "") {
  return (value || fallback).trim();
}

function CanvasLogo({ values }: { values: LaunchDesignFormValues }) {
  return values.assets.logoUrl ? (
    <SafeDesignImage
      src={values.assets.logoUrl}
      alt={`${values.content.headline} logo`}
      className="h-14 w-14 rounded-2xl object-cover"
      fallbackClassName="h-14 w-14"
    />
  ) : (
    <div className="grid h-14 w-14 place-items-center rounded-2xl border border-current/20 bg-current/10 text-sm font-black">
      LF
    </div>
  );
}

function FeatureList({ values }: { values: LaunchDesignFormValues }) {
  const features = [values.content.featureOne, values.content.featureTwo, values.content.featureThree].filter(Boolean);
  if (!features.length) return null;

  return (
    <div className="grid gap-2">
      {features.slice(0, 3).map((feature) => (
        <div key={feature} className="flex items-start gap-2 rounded-[1rem] bg-black/[0.08] px-3 py-2 text-[0.72em] font-semibold leading-snug">
          <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words [overflow-wrap:anywhere]">{feature}</span>
        </div>
      ))}
    </div>
  );
}

function DetailPanel({ values, dark }: { values: LaunchDesignFormValues; dark?: boolean }) {
  const detailItems = [
    values.content.badgeText,
    values.content.cta || "Visit project",
    values.content.url,
    values.content.footerText
  ].filter(Boolean);

  return (
    <div
      className={cn(
        "rounded-[1.35rem] border p-4",
        dark ? "border-white/14 bg-white/8" : "border-black/10 bg-white/42"
      )}
    >
      <p className="text-[0.68em] font-black uppercase tracking-[0.18em]" style={{ color: dark ? "#E8D69A" : "#8B6C25" }}>
        Launch notes
      </p>
      <div className="mt-3 grid gap-2">
        {detailItems.map((item) => (
          <div
            key={item}
            className={cn("rounded-[1rem] px-3 py-2 text-[0.62em] font-semibold leading-snug [overflow-wrap:anywhere]", dark ? "bg-white/10" : "bg-black/[0.045]")}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

function ScreenshotPanel({ values, dark }: { values: LaunchDesignFormValues; dark?: boolean }) {
  return (
    <div className={cn("overflow-hidden rounded-[1.4rem] border p-3", dark ? "border-white/14 bg-white/8" : "border-black/10 bg-white/45")}>
      <SafeDesignImage
        src={values.assets.screenshotUrl || values.assets.backgroundImageUrl}
        alt="Launch design visual asset"
        className="h-full min-h-36 w-full rounded-[1rem] object-cover"
        fallbackClassName="min-h-36 w-full"
      />
    </div>
  );
}

function textScaleFor(value: string, base: number) {
  const length = value.trim().length;
  if (length > 70) return base * 0.5;
  if (length > 58) return base * 0.58;
  if (length > 46) return base * 0.66;
  if (length > 34) return base * 0.78;
  if (length > 24) return base * 0.88;
  return base;
}

function contentScaleFor(values: LaunchDesignFormValues, isVertical: boolean, isWide: boolean) {
  const totalLength = [
    values.content.headline,
    values.content.subheading,
    values.content.body,
    values.content.featureOne,
    values.content.featureTwo,
    values.content.featureThree,
    values.content.cta,
    values.content.url,
    values.content.badgeText,
    values.content.footerText
  ].join(" ").trim().length;

  const shapeScale = isVertical ? 0.86 : isWide ? 0.96 : 0.9;
  if (totalLength > 1200) return shapeScale * 0.48;
  if (totalLength > 900) return shapeScale * 0.56;
  if (totalLength > 650) return shapeScale * 0.66;
  if (totalLength > 430) return shapeScale * 0.78;
  if (totalLength > 280) return shapeScale * 0.88;
  return shapeScale;
}

export const DesignCanvas = forwardRef<HTMLDivElement, {
  values: LaunchDesignFormValues;
  className?: string;
  mini?: boolean;
}>(
  function DesignCanvas({ values, className, mini = false }, ref) {
    const preset = getCanvasPreset(values.format, values.customWidth, values.customHeight);
    const template = getLaunchTemplate(values.templateKey);
    const accent = safeColor(values.style.accentColor, "#D6B76A");
    const background = values.templateKey === "midnight-gold" || values.style.visualStyle === "Midnight Gold"
      ? safeColor(values.style.primaryColor, "#11100D")
      : safeColor(values.style.backgroundColor, "#FFF8EC");
    const text = values.templateKey === "midnight-gold" || values.style.visualStyle === "Midnight Gold"
      ? "#FFF8EC"
      : safeColor(values.style.textColor, "#111111");
    const soft = safeColor(values.style.secondaryColor, "#F7F1E6");
    const headline = fullText(values.content.headline, "Launch smarter");
    const subheading = fullText(values.content.subheading, "A polished launch asset from LaunchForge.");
    const body = fullText(values.content.body || values.content.captionExcerpt, "Turn launch data into a premium visual announcement.");
    const dark = background.toLowerCase() === "#11100d" || values.templateKey === "midnight-gold";
    const aspectRatio = `${preset.width} / ${preset.height}`;
    const isVertical = preset.height > preset.width;
    const isWide = preset.width > preset.height;
    const isSquare = preset.width === preset.height;
    const hasFeatureGrid = template.layoutConfig.layoutStyle === "Feature Grid";
    const hasPosterLayout = template.layoutConfig.layoutStyle === "Poster";
    const shouldBalanceSquare = isSquare && !hasPosterLayout && !mini;
    const hasVisualAsset = Boolean(values.assets.screenshotUrl || values.assets.backgroundImageUrl);
    const borderWidth = values.style.borderStyle === "Strong" ? 3 : values.style.borderStyle === "None" ? 0 : 1;
    const baseHeadlineSize = isVertical ? 4.25 : isWide ? 3.45 : 3.65;
    const headlineSize = mini ? 2.15 : textScaleFor(headline, baseHeadlineSize);
    const contentScale = mini ? 0.72 : contentScaleFor(values, isVertical, isWide);
    const canvasMaxWidth = mini ? undefined : `min(100%, calc(72vh * ${preset.width / preset.height}))`;

    return (
      <div
        ref={ref}
        aria-label={`${values.title} design preview`}
        className={cn(
          "relative isolate w-full overflow-hidden rounded-[1.8rem] shadow-[0_30px_90px_rgba(17,16,13,0.20)]",
          className
        )}
        style={{
          aspectRatio,
          maxWidth: canvasMaxWidth,
          marginInline: "auto",
          background,
          color: text,
          border: `${borderWidth}px solid ${dark ? "rgba(232,214,154,0.28)" : "rgba(17,16,13,0.12)"}`
        }}
      >
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              values.style.backgroundPattern === "Subtle Grid"
                ? `linear-gradient(${dark ? "rgba(255,248,236,0.08)" : "rgba(17,16,13,0.06)"} 1px, transparent 1px), linear-gradient(90deg, ${dark ? "rgba(255,248,236,0.08)" : "rgba(17,16,13,0.06)"} 1px, transparent 1px)`
                : values.style.backgroundPattern === "Editorial Lines"
                  ? `repeating-linear-gradient(135deg, transparent 0 18px, ${accent}22 18px 20px)`
                  : values.style.backgroundPattern === "Glass Bands"
                    ? `linear-gradient(135deg, ${accent}30, transparent 42%), linear-gradient(315deg, rgba(255,255,255,0.32), transparent 46%)`
                    : undefined,
            backgroundSize: values.style.backgroundPattern === "Subtle Grid" ? "44px 44px" : undefined
          }}
        />
        {values.assets.backgroundImageUrl ? (
          <SafeDesignImage
            src={values.assets.backgroundImageUrl}
            alt="Background visual"
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-[0.18]"
            fallbackClassName="hidden"
          />
        ) : null}
        <div
          className={cn(
            "relative z-10 flex h-full w-full flex-col p-[6%]",
            hasPosterLayout ? "items-center justify-center text-center" : "justify-between",
            mini && "p-[7%]"
          )}
          style={{ fontSize: `${contentScale}em` }}
        >
          <div className="flex items-center justify-between gap-4">
            <CanvasLogo values={values} />
            <span
              className="rounded-full border px-4 py-2 text-[0.72em] font-black uppercase tracking-[0.18em]"
              style={{ borderColor: `${accent}66`, background: `${accent}22`, color: dark ? "#F8E6AF" : "#6D5421" }}
            >
              {fullText(values.content.badgeText || template.defaultContent.badgeText, "Launch")}
            </span>
          </div>

          <div
            className={cn(
              "grid gap-[5%]",
              isWide && !hasPosterLayout ? "grid-cols-[1.05fr_0.85fr] items-end" : "grid-cols-1",
              shouldBalanceSquare && "grid-cols-[1fr_0.58fr] items-end"
            )}
          >
            <div className={cn("max-w-full", hasPosterLayout && "mx-auto max-w-[82%]", shouldBalanceSquare && "min-w-0")}>
              <p className="text-[0.78em] font-bold uppercase tracking-[0.18em]" style={{ color: dark ? "#E8D69A" : "#8B6C25" }}>
                {values.designType}
              </p>
              <h2
                className={cn(
                  "mt-[3%] max-w-full break-words font-display font-semibold leading-[0.92] tracking-normal [overflow-wrap:anywhere]"
                )}
                style={{ fontSize: `${headlineSize}em` }}
              >
                {headline}
              </h2>
              <p className={cn("mt-[4%] max-w-[44rem] break-words text-[1.02em] font-semibold leading-snug opacity-86 [overflow-wrap:anywhere]", mini && "text-[0.9em]")}>
                {subheading}
              </p>
              {!mini ? (
                <p className="mt-[3%] max-w-[42rem] break-words text-[0.82em] leading-relaxed opacity-72 [overflow-wrap:anywhere]">
                  {body}
                </p>
              ) : null}
            </div>

            {(isWide || hasFeatureGrid) && !shouldBalanceSquare ? (
              <div className="grid gap-4">
                <ScreenshotPanel values={values} dark={dark} />
                {!mini ? <FeatureList values={values} /> : null}
              </div>
            ) : null}
            {shouldBalanceSquare ? (
              <div className="grid min-w-0 gap-4">
                {hasVisualAsset ? <ScreenshotPanel values={values} dark={dark} /> : <DetailPanel values={values} dark={dark} />}
                <FeatureList values={values} />
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[0.78em] font-black uppercase tracking-[0.16em]" style={{ color: dark ? "#E8D69A" : "#8B6C25" }}>
                {fullText(values.content.cta, "Visit project")}
              </p>
              <p className="mt-1 break-all text-[0.72em] opacity-65">{fullText(values.content.url || values.content.footerText, "launchforge.app")}</p>
            </div>
            <div className="flex max-w-[58%] items-start gap-2 rounded-[1.2rem] px-3 py-2 text-[0.72em] font-bold leading-snug" style={{ background: dark ? "rgba(255,255,255,0.09)" : `${soft}cc` }}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span className="min-w-0 break-words [overflow-wrap:anywhere]">{fullText(values.content.footerText, "LaunchForge")}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
